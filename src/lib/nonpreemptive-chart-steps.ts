import type { NonpreemptiveScheduleResult } from '../algorithms/nonpreemptive-scheduler'
import type { ProcessRow, SimulationStep } from '../types/scheduler'
import type { QueueSlot } from '../types/gantt'
import type { ChartSimulationStep, ScenarioMessage, SimulationAction } from '../types/simulation'

export interface NonpreemptiveChartScenario {
  steps: ChartSimulationStep[]
  /** Playback info snapshots aligned 1:1 with `steps`. */
  infoSteps: SimulationStep[]
}

export interface ChartReadyEntry {
  process: ProcessRow
  inputIndex: number
}

export interface NonpreemptiveChartOptions {
  /** Orders waiting processes for Ready Queue lanes and dispatch info. */
  orderReady: (ready: readonly ChartReadyEntry[], currentTime: number) => ChartReadyEntry[]
  /** Scenario beat used when a queued process is promoted to the CPU. */
  dispatchMessage: (process: ProcessRow, start: number) => ScenarioMessage
}

interface ScheduledRun {
  process: ProcessRow
  inputIndex: number
  start: number
  end: number
}

type ChartEvent =
  | { type: 'arrival'; time: number; run: ScheduledRun; order: number }
  | { type: 'idle'; time: number; end: number; order: number }
  | { type: 'dispatch'; time: number; run: ScheduledRun; order: number }
  | { type: 'burst'; time: number; run: ScheduledRun; order: number }

const EVENT_ORDER = { idle: 0, dispatch: 1, arrival: 2, burst: 3 } as const

/**
 * Builds chart steps for a non-preemptive result in chronological order.
 *
 * Arrival rule mirrors FCFS: arrival while CPU is free (nothing running and
 * nobody waiting) drops onto the main timeline as pending; otherwise the
 * process enters the Ready Queue. After each queued arrival and at each
 * dispatch the whole queue is re-emitted via `queue:set-slots`, so lane
 * order always matches `orderReady` at that moment. Queue widths encode
 * burst time (`positionTime` = arrival).
 */
export function buildNonpreemptiveChartSteps(
  processes: readonly ProcessRow[],
  result: NonpreemptiveScheduleResult,
  options: NonpreemptiveChartOptions,
): NonpreemptiveChartScenario {
  const byLabel = new Map(
    processes.map((process, inputIndex) => [process.label, { process, inputIndex }]),
  )

  const runs: ScheduledRun[] = []
  for (const segment of result.timeline) {
    if (segment.label === 'IDLE') continue
    const entry = byLabel.get(segment.label)
    if (!entry) continue
    runs.push({
      process: entry.process,
      inputIndex: entry.inputIndex,
      start: segment.start,
      end: segment.end,
    })
  }

  const byArrival = [...runs].sort(
    (a, b) => a.process.arrivalTime - b.process.arrivalTime || a.inputIndex - b.inputIndex,
  )

  const events: ChartEvent[] = []
  let order = 0
  let idleCounter = 0

  for (const segment of result.timeline) {
    if (segment.label === 'IDLE') {
      idleCounter++
      events.push({ type: 'idle', time: segment.start, end: segment.end, order: order++ })
    }
  }

  for (const run of runs) {
    events.push({ type: 'arrival', time: run.process.arrivalTime, run, order: order++ })
    events.push({ type: 'dispatch', time: run.start, run, order: order++ })
    events.push({ type: 'burst', time: run.start, run, order: order++ })
  }

  events.sort(
    (a, b) => a.time - b.time || EVENT_ORDER[a.type] - EVENT_ORDER[b.type] || a.order - b.order,
  )

  const steps: ChartSimulationStep[] = []
  const infoSteps: SimulationStep[] = []
  const arrived = new Set<string>()
  const dispatched = new Set<string>()
  let currentRun: ScheduledRun | null = null
  let idleSeq = 0

  function waitingRuns(): ScheduledRun[] {
    return byArrival.filter((run) => arrived.has(run.process.id) && !dispatched.has(run.process.id))
  }

  /** Ready Queue in selection order at `time`, as renderer-ready slots. */
  function readyEntries(): ChartReadyEntry[] {
    return waitingRuns().map((run) => ({ process: run.process, inputIndex: run.inputIndex }))
  }

  function orderedSlots(time: number): QueueSlot[] {
    const ordered = options.orderReady(readyEntries(), time)
    return ordered.map(({ process }, lane) => ({
      id: `${process.id}-segment`,
      processId: process.label,
      arrivalTime: process.arrivalTime,
      endTime: process.arrivalTime + process.burstTime,
      positionTime: process.arrivalTime,
      lane,
    }))
  }

  function orderedWaitingLabels(time: number): string[] {
    return options.orderReady(readyEntries(), time).map((entry) => entry.process.label)
  }

  function push(step: ChartSimulationStep, info: SimulationStep) {
    steps.push(step)
    infoSteps.push(info)
  }

  for (const event of events) {
    if (event.type === 'idle') {
      idleSeq++
      const segmentId = `idle-segment-${idleSeq}`
      push(
        {
          id: `idle-${idleSeq}`,
          message: {
            key: 'idle',
            params: { time: event.time, duration: event.end - event.time },
          },
          actions: [
            {
              type: 'gantt:drop-segment',
              segment: {
                id: segmentId,
                processId: 'IDLE',
                startTime: event.time,
                endTime: event.time,
              },
            },
            {
              type: 'gantt:expand-segment',
              id: segmentId,
              targetEndTime: event.end,
            },
          ],
        },
        {
          time: event.time,
          runningLabel: null,
          readyQueue: orderedWaitingLabels(event.time),
          cpuState: 'idle',
        },
      )
      continue
    }

    const run = event.run
    const { process } = run
    const segmentId = `${process.id}-segment`

    if (event.type === 'arrival') {
      arrived.add(process.id)
      const cpuFree = currentRun === null && waitingRuns().length === 1
      const atDispatchInstant = process.arrivalTime === run.start
      const waiting = waitingRuns()

      if (cpuFree || atDispatchInstant) {
        // Dispatch sorts before arrival at the same time; the arrival step
        // drops the pending segment and the burst step expands it.
        push(
          {
            id: `${process.id}-arrival`,
            message: {
              key: 'arrival',
              params: { label: process.label, time: process.arrivalTime },
            },
            actions: [
              {
                type: 'gantt:drop-segment',
                segment: {
                  id: segmentId,
                  processId: process.label,
                  startTime: process.arrivalTime,
                  endTime: process.arrivalTime,
                },
              },
            ],
          },
          {
            time: process.arrivalTime,
            runningLabel: currentRun?.process.label ?? null,
            readyQueue: waiting
              .filter((item) => item.process.id !== process.id)
              .map((item) => item.process.label),
            cpuState: currentRun ? 'busy' : 'dispatch',
          },
        )
      } else {
        const actions: SimulationAction[] = [
          {
            type: 'queue:drop-segment',
            segment: {
              id: segmentId,
              processId: process.label,
              startTime: process.arrivalTime,
              endTime: process.arrivalTime,
            },
          },
          {
            type: 'queue:expand-segment',
            id: segmentId,
            targetEndTime: process.arrivalTime + process.burstTime,
          },
          {
            type: 'queue:set-slots',
            slots: orderedSlots(process.arrivalTime),
          },
        ]
        push(
          {
            id: `${process.id}-arrival`,
            message: {
              key: 'arrivalQueued',
              params: { label: process.label, time: process.arrivalTime },
            },
            actions,
          },
          {
            time: process.arrivalTime,
            runningLabel: currentRun?.process.label ?? null,
            readyQueue: orderedWaitingLabels(process.arrivalTime),
            cpuState: currentRun ? 'busy' : 'idle',
          },
        )
      }
      continue
    }

    if (event.type === 'dispatch') {
      dispatched.add(process.id)
      const wasQueued = arrived.has(process.id) && process.arrivalTime < run.start
      currentRun = run

      if (process.arrivalTime === run.start) {
        // Arrival step already dropped the pending segment; dispatch merges
        // into the burst step.
        continue
      }

      if (wasQueued) {
        const actions: SimulationAction[] = [
          {
            type: 'gantt:promote-from-queue',
            segment: {
              id: segmentId,
              processId: process.label,
              startTime: run.start,
              endTime: run.end,
            },
          },
        ]
        const remaining = orderedSlots(run.start)
        if (remaining.length > 0) {
          actions.push({ type: 'queue:set-slots', slots: remaining })
        }
        push(
          {
            id: `${process.id}-dispatch`,
            message: options.dispatchMessage(process, run.start),
            actions,
          },
          {
            time: run.start,
            runningLabel: process.label,
            readyQueue: orderedWaitingLabels(run.start),
            cpuState: 'dispatch',
          },
        )
      }
      continue
    }

    // burst
    const needsExpand = process.arrivalTime === run.start
    push(
      {
        id: `${process.id}-burst`,
        message: {
          key: 'burst',
          params: { label: process.label, time: run.start, duration: process.burstTime },
        },
        actions: needsExpand
          ? [{ type: 'gantt:expand-segment' as const, id: segmentId, targetEndTime: run.end }]
          : [],
      },
      {
        time: run.start,
        runningLabel: process.label,
        readyQueue: orderedWaitingLabels(run.start),
        cpuState: needsExpand ? 'busy' : 'dispatch',
      },
    )
    currentRun = run
  }

  if (result.makespan > 0 && runs.length > 0) {
    steps.push({
      id: 'completed',
      message: { key: 'completed', params: { time: result.makespan } },
      actions: [],
    })
    infoSteps.push({
      time: result.makespan,
      runningLabel: null,
      readyQueue: [],
      cpuState: 'idle',
    })
  }

  return { steps, infoSteps }
}
