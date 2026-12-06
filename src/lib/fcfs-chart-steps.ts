import type { FcfsResult } from '../algorithms/fcfs'
import type { ProcessRow, SimulationStep } from '../types/scheduler'
import type { ChartSimulationStep } from '../types/simulation'

export interface FcfsChartScenario {
  steps: ChartSimulationStep[]
  /** Playback info snapshots aligned 1:1 with `steps`. */
  infoSteps: SimulationStep[]
}

interface ScheduledRun {
  process: ProcessRow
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
 * Builds backup-engine chart steps for an FCFS result in chronological order.
 *
 * Arrival rule: a process arriving while CPU is free (nothing running and
 * nobody waiting, including arrivals exactly at a completion time) drops
 * directly onto the main timeline as pending. A process arriving while CPU
 * is busy or a queue exists drops into the queue lane and expands to its
 * burst width. Queued processes promote onto the main timeline at dispatch;
 * the following burst step is a text-only beat.
 */
export function buildFcfsChartSteps(
  processes: readonly ProcessRow[],
  result: FcfsResult,
): FcfsChartScenario {
  const runs: ScheduledRun[] = []
  for (const segment of result.timeline) {
    if (segment.label === 'IDLE') continue
    const process = processes.find((item) => item.label === segment.label)
    if (!process) continue
    runs.push({ process, start: segment.start, end: segment.end })
  }

  const byArrival = [...runs].sort(
    (a, b) =>
      a.process.arrivalTime - b.process.arrivalTime ||
      a.process.label.localeCompare(b.process.label),
  )

  const events: ChartEvent[] = []
  let order = 0
  let idleCounter = 0

  for (const segment of result.timeline) {
    if (segment.label === 'IDLE') {
      idleCounter++
      events.push({
        type: 'idle',
        time: segment.start,
        end: segment.end,
        order: order++,
      })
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

  void byArrival

  const steps: ChartSimulationStep[] = []
  const infoSteps: SimulationStep[] = []
  const arrived = new Set<string>()
  const dispatched = new Set<string>()
  let currentRun: ScheduledRun | null = null
  let idleSeq = 0

  function waitingLabels(excludeDispatchedAtTime?: number): string[] {
    void excludeDispatchedAtTime
    return byArrival
      .filter((run) => arrived.has(run.process.id) && !dispatched.has(run.process.id))
      .map((run) => run.process.label)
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
          readyQueue: waitingLabels(),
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
      const cpuFree = currentRun === null && waitingLabels().length === 1
      const atDispatchInstant = process.arrivalTime === run.start
      const waiting = waitingLabels()

      if (cpuFree || atDispatchInstant) {
        // Dispatch event for this run sorts before its arrival at same time
        // when start === arrival. Handle arrival-on-main here; dispatch step
        // becomes burst when start === arrival.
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
            runningLabel: null,
            readyQueue: waiting.filter((label) => label !== process.label),
            cpuState: currentRun ? 'busy' : 'dispatch',
          },
        )
      } else {
        push(
          {
            id: `${process.id}-arrival`,
            message: {
              key: 'arrivalQueued',
              params: { label: process.label, time: process.arrivalTime },
            },
            actions: [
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
            ],
          },
          {
            time: process.arrivalTime,
            runningLabel: currentRun?.process.label ?? null,
            readyQueue: waiting,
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
      const waiting = waitingLabels()

      if (process.arrivalTime === run.start) {
        // Arrival step already dropped pending segment. Dispatch merges into
        // burst step; emit nothing separate to avoid duplicate steps.
        continue
      }

      if (wasQueued) {
        push(
          {
            id: `${process.id}-dispatch`,
            message: {
              key: 'dispatch',
              params: { label: process.label, time: run.start },
            },
            actions: [
              {
                type: 'gantt:promote-from-queue',
                segment: {
                  id: segmentId,
                  processId: process.label,
                  startTime: run.start,
                  endTime: run.end,
                },
              },
            ],
          },
          {
            time: run.start,
            runningLabel: process.label,
            readyQueue: waiting,
            cpuState: 'dispatch',
          },
        )
      }
      continue
    }

    // burst
    const waiting = waitingLabels()
    const needsExpand = process.arrivalTime === run.start
    push(
      {
        id: `${process.id}-burst`,
        message: {
          key: 'burst',
          params: {
            label: process.label,
            time: run.start,
            duration: process.burstTime,
          },
        },
        actions: needsExpand
          ? [
              {
                type: 'gantt:expand-segment' as const,
                id: segmentId,
                targetEndTime: run.end,
              },
            ]
          : [],
      },
      {
        time: run.start,
        runningLabel: process.label,
        readyQueue: waiting,
        cpuState: needsExpand ? 'busy' : 'dispatch',
      },
    )
    currentRun = run
  }

  if (result.makespan > 0 && runs.length > 0) {
    const last = runs[runs.length - 1]!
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
    void last
  }

  return { steps, infoSteps }
}
