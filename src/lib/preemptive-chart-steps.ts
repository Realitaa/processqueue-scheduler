import type { PreemptiveScheduleResult } from '../algorithms/preemptive-scheduler'
import type { ProcessRow, SimulationStep } from '../types/scheduler'
import type { QueueSlot } from '../types/gantt'
import type { ChartSimulationStep, ScenarioMessage, SimulationAction } from '../types/simulation'

export interface PreemptiveChartScenario {
  steps: ChartSimulationStep[]
  /** Playback info snapshots aligned 1:1 with `steps`. */
  infoSteps: SimulationStep[]
}

export interface PreemptiveReadyEntry {
  process: ProcessRow
  inputIndex: number
  remainingTime: number
}

export interface PreemptiveChartOptions {
  /**
   * Show arrivals before a preemption at the same instant. Round Robin needs
   * this because boundary arrivals queue ahead of the preempted process.
   */
  arrivalsBeforePreempt?: boolean
  /**
   * Orders waiting processes for Ready Queue lanes and dispatch info.
   * `remainingTime` is remaining burst at that moment.
   */
  orderReady: (
    ready: readonly PreemptiveReadyEntry[],
    currentTime: number,
  ) => PreemptiveReadyEntry[]
  /** Scenario beat used when a queued process takes the CPU. */
  dispatchMessage: (
    process: ProcessRow,
    start: number,
    resumed: boolean,
    remainingTime: number,
  ) => ScenarioMessage
  /** Scenario beat used when a running process is preempted back to the queue. */
  preemptedMessage: (process: ProcessRow, time: number, remainingTime: number) => ScenarioMessage
}

interface TimelineSlice {
  process: ProcessRow
  inputIndex: number
  start: number
  end: number
  remainingAfter: number
}

type ChartEvent =
  | { type: 'arrival'; time: number; run: TimelineSlice; order: number }
  | { type: 'idle'; time: number; end: number; order: number }
  | { type: 'dispatch'; time: number; run: TimelineSlice; order: number }
  | { type: 'burst'; time: number; run: TimelineSlice; order: number }
  | { type: 'preempt'; time: number; run: TimelineSlice; order: number }

const EVENT_ORDER = { idle: 0, preempt: 1, dispatch: 2, arrival: 3, burst: 4 } as const

/**
 * Builds chart steps for a preemptive result in chronological order.
 *
 * Each timeline slice gets its own segment id (first slice
 * `<processId>-segment`, later slices `<processId>-segment/<n>`), so a
 * preempted process re-enters the Ready Queue under the id of its next
 * slice while earlier slices stay on the main timeline. Queue slot widths
 * encode remaining burst time. Queue order is re-emitted via
 * `queue:set-slots` on every queued arrival, preemption, and dispatch from
 * the queue.
 */
export function buildPreemptiveChartSteps(
  processes: readonly ProcessRow[],
  result: PreemptiveScheduleResult,
  options: PreemptiveChartOptions,
): PreemptiveChartScenario {
  const byLabel = new Map(
    processes.map((process, inputIndex) => [process.label, { process, inputIndex }]),
  )

  const runs: TimelineSlice[] = []
  for (const run of result.runs ?? []) {
    runs.push({
      process: run.process,
      inputIndex: run.inputIndex,
      start: run.start,
      end: run.end,
      remainingAfter: run.remainingAfter,
    })
  }
  if (runs.length === 0) {
    for (const segment of result.timeline) {
      if (segment.label === 'IDLE') continue
      const entry = byLabel.get(segment.label)
      if (!entry) continue
      runs.push({
        process: entry.process,
        inputIndex: entry.inputIndex,
        start: segment.start,
        end: segment.end,
        remainingAfter: 0,
      })
    }
  }

  const byArrival = [...runs].sort(
    (a, b) => a.process.arrivalTime - b.process.arrivalTime || a.inputIndex - b.inputIndex,
  )

  const runsByProcess = new Map<string, TimelineSlice[]>()
  for (const run of runs) {
    const list = runsByProcess.get(run.process.id) ?? []
    list.push(run)
    runsByProcess.set(run.process.id, list)
  }
  const sliceIndex = new Map<TimelineSlice, number>()
  for (const list of runsByProcess.values()) {
    list.forEach((run, index) => sliceIndex.set(run, index))
  }
  const isFirstRun = (run: TimelineSlice) => sliceIndex.get(run) === 0
  const isLastRun = (run: TimelineSlice) => {
    const list = runsByProcess.get(run.process.id) ?? []
    return list[list.length - 1] === run
  }
  const startingAt = new Map<number, Set<string>>()
  for (const run of runs) {
    const set = startingAt.get(run.start) ?? new Set<string>()
    set.add(run.process.id)
    startingAt.set(run.start, set)
  }

  function segmentIdFor(processId: string, index: number): string {
    return index === 0 ? `${processId}-segment` : `${processId}-segment/${index}`
  }

  const events: ChartEvent[] = []
  let order = 0

  for (const segment of result.timeline) {
    if (segment.label === 'IDLE') {
      events.push({ type: 'idle', time: segment.start, end: segment.end, order: order++ })
    }
  }

  for (const run of runs) {
    if (isFirstRun(run)) {
      events.push({ type: 'arrival', time: run.process.arrivalTime, run, order: order++ })
    }
    events.push({ type: 'dispatch', time: run.start, run, order: order++ })
    events.push({ type: 'burst', time: run.start, run, order: order++ })
    if (!isLastRun(run)) {
      events.push({ type: 'preempt', time: run.end, run, order: order++ })
    }
  }

  const preemptTimes = new Set(
    options.arrivalsBeforePreempt
      ? runs.filter((run) => !isLastRun(run)).map((run) => run.end)
      : [],
  )
  const eventRank = (event: ChartEvent) =>
    event.type === 'arrival' && preemptTimes.has(event.time)
      ? EVENT_ORDER.preempt - 0.5
      : EVENT_ORDER[event.type]

  events.sort((a, b) => a.time - b.time || eventRank(a) - eventRank(b) || a.order - b.order)

  const steps: ChartSimulationStep[] = []
  const infoSteps: SimulationStep[] = []

  const remainingById = new Map(processes.map((process) => [process.id, process.burstTime]))
  const arrivedIds = new Set<string>()
  const startedCountById = new Map<string, number>()
  const queueEntryTimeById = new Map<string, number>()
  const completedProcesses = new Set<string>()
  /** Arrived straight onto the main timeline but not dispatched yet. */
  const pendingOnMain = new Set<string>()
  let currentRun: TimelineSlice | null = null
  let idleSeq = 0

  function queueEntries(time: number, excludeStartingAtTime = false): PreemptiveReadyEntry[] {
    const entries: PreemptiveReadyEntry[] = []
    const seen = new Set<string>()
    for (const run of byArrival) {
      const process = run.process
      if (seen.has(process.id)) continue
      seen.add(process.id)
      if (process.arrivalTime > time) continue
      if (!arrivedIds.has(process.id)) continue
      if (completedProcesses.has(process.id)) continue
      if (pendingOnMain.has(process.id)) continue
      if (currentRun && currentRun.process.id === process.id) continue
      if (excludeStartingAtTime && startingAt.get(time)?.has(process.id)) continue
      entries.push({
        process,
        inputIndex: run.inputIndex,
        remainingTime: remainingById.get(process.id) ?? process.burstTime,
      })
    }
    return entries
  }

  function orderedSlots(time: number, excludeStartingAtTime = false): QueueSlot[] {
    return options
      .orderReady(queueEntries(time, excludeStartingAtTime), time)
      .map(({ process, remainingTime }, lane) => {
        const positionTime = queueEntryTimeById.get(process.id) ?? time
        return {
          id: segmentIdFor(process.id, startedCountById.get(process.id) ?? 0),
          processId: process.label,
          arrivalTime: process.arrivalTime,
          endTime: positionTime + remainingTime,
          positionTime,
          lane,
        }
      })
  }

  function orderedWaitingLabels(time: number, excludeStartingAtTime = false): string[] {
    return options
      .orderReady(queueEntries(time, excludeStartingAtTime), time)
      .map((entry) => entry.process.label)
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
    const segmentId = segmentIdFor(process.id, sliceIndex.get(run)!)

    if (event.type === 'arrival') {
      arrivedIds.add(process.id)
      const cpuFree = currentRun === null && queueEntries(event.time).length <= 1
      const atDispatchInstant = process.arrivalTime === run.start

      if (cpuFree || atDispatchInstant) {
        if (!startedCountById.has(process.id)) pendingOnMain.add(process.id)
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
            readyQueue: orderedWaitingLabels(process.arrivalTime).filter(
              (label) => label !== process.label,
            ),
            cpuState: currentRun ? 'busy' : 'dispatch',
          },
        )
      } else {
        queueEntryTimeById.set(process.id, process.arrivalTime)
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

    if (event.type === 'preempt') {
      const remainingTime = run.remainingAfter
      remainingById.set(process.id, remainingTime)
      queueEntryTimeById.set(process.id, event.time)
      if (currentRun?.process.id === process.id) currentRun = null
      const requeueId = segmentIdFor(process.id, sliceIndex.get(run)! + 1)

      const actions: SimulationAction[] = [
        {
          type: 'queue:drop-segment',
          segment: {
            id: requeueId,
            processId: process.label,
            startTime: event.time,
            endTime: event.time,
          },
        },
        {
          type: 'queue:expand-segment',
          id: requeueId,
          targetEndTime: event.time + remainingTime,
        },
        {
          type: 'queue:set-slots',
          slots: orderedSlots(event.time),
        },
      ]
      push(
        {
          id: `${requeueId}-preempt`,
          message: options.preemptedMessage(process, event.time, remainingTime),
          actions,
        },
        {
          time: event.time,
          runningLabel: null,
          readyQueue: orderedWaitingLabels(event.time),
          cpuState: 'dispatch',
        },
      )
      continue
    }

    if (event.type === 'dispatch') {
      const resumed = !isFirstRun(run)
      pendingOnMain.delete(process.id)
      startedCountById.set(process.id, (startedCountById.get(process.id) ?? 0) + 1)
      remainingById.set(process.id, run.end - run.start + run.remainingAfter)
      currentRun = run

      if (process.arrivalTime === run.start && isFirstRun(run)) {
        continue
      }

      const wasQueued = process.arrivalTime < run.start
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
        const remainingSlots = orderedSlots(run.start)
        if (remainingSlots.length > 0) {
          actions.push({ type: 'queue:set-slots', slots: remainingSlots })
        }
        push(
          {
            id: `${segmentId}-dispatch`,
            message: options.dispatchMessage(
              process,
              run.start,
              resumed,
              run.end - run.start + run.remainingAfter,
            ),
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
    const needsExpand = process.arrivalTime === run.start && isFirstRun(run)
    push(
      {
        id: `${segmentId}-burst`,
        message: {
          key: 'burst',
          params: { label: process.label, time: run.start, duration: run.end - run.start },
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
    if (isLastRun(run)) {
      completedProcesses.add(process.id)
      remainingById.set(process.id, 0)
    } else {
      remainingById.set(process.id, run.remainingAfter)
    }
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
