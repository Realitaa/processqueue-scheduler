import type {
  ProcessResult,
  ProcessRow,
  SchedulingDecision,
  SimulationStep,
  TimelineSegment,
} from '../types/scheduler'
import { toCandidate } from './decisions'

export interface NonpreemptiveScheduleResult {
  /** Execution order segments, including IDLE gaps. */
  timeline: TimelineSegment[]
  /** Per-process metrics in input order. */
  results: ProcessResult[]
  averages: {
    turnaroundTime: number
    waitingTime: number
    responseTime: number
  }
  /** Dispatch-boundary snapshots for playback. */
  steps: SimulationStep[]
  /** Every selection the scheduler made, in chronological order. */
  decisions: SchedulingDecision[]
  /** CPU finish time. Equals timeline end; 0 for empty input. */
  makespan: number
}

export interface ScheduledProcess {
  process: ProcessRow
  inputIndex: number
}

/**
 * Returns the ready queue in selection order (index 0 runs next) for the
 * given decision time. Implementations must be deterministic: primary
 * criterion first, then arrival time, then input order.
 */
export type ReadyQueueOrder = (
  ready: readonly ScheduledProcess[],
  currentTime: number,
) => ScheduledProcess[]

export function compareArrivalThenInput(a: ScheduledProcess, b: ScheduledProcess): number {
  return a.process.arrivalTime - b.process.arrivalTime || a.inputIndex - b.inputIndex
}

function average(values: number[]): number {
  if (values.length === 0) return 0
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

/**
 * Shared non-preemptive dispatch loop: at each CPU-free moment all arrived
 * processes are ordered by `orderReady`, the head runs to completion, and
 * idle gaps become `IDLE` timeline segments. Selection policy lives entirely
 * in the supplied ordering function.
 */
export function runNonpreemptive(
  processes: readonly ProcessRow[],
  orderReady: ReadyQueueOrder,
): NonpreemptiveScheduleResult {
  const entries: ScheduledProcess[] = processes.map((process, inputIndex) => ({
    process,
    inputIndex,
  }))
  const byArrival = [...entries].sort(compareArrivalThenInput)

  const timeline: TimelineSegment[] = []
  const steps: SimulationStep[] = []
  const decisions: SchedulingDecision[] = []
  const resultsById = new Map<string, ProcessResult>()
  let ready: ScheduledProcess[] = []

  let currentTime = 0
  let arrivalIndex = 0
  let segmentCounter = 0
  let dispatched = 0

  function enqueueArrivals(upTo: number) {
    while (
      arrivalIndex < byArrival.length &&
      byArrival[arrivalIndex]!.process.arrivalTime <= upTo
    ) {
      ready.push(byArrival[arrivalIndex]!)
      arrivalIndex++
    }
  }

  while (dispatched < entries.length) {
    enqueueArrivals(currentTime)

    if (ready.length === 0) {
      const nextArrival = byArrival[arrivalIndex]!.process.arrivalTime
      timeline.push({
        id: `s${++segmentCounter}`,
        label: 'IDLE',
        start: currentTime,
        end: nextArrival,
      })
      steps.push({ time: currentTime, runningLabel: null, readyQueue: [], cpuState: 'idle' })
      currentTime = nextArrival
      continue
    }

    const ordered = orderReady(ready, currentTime)
    const runningEntry = ordered[0]!
    const running = runningEntry.process
    decisions.push({
      time: currentTime,
      kind: 'dispatch',
      chosenId: running.id,
      runningId: null,
      candidates: ordered.map((entry) => toCandidate(entry.process, currentTime)),
    })
    ready = ready.filter((entry) => entry !== runningEntry)
    const start = currentTime
    const completionTime = start + running.burstTime

    timeline.push({
      id: `s${++segmentCounter}`,
      label: running.label,
      start,
      end: completionTime,
    })

    steps.push({
      time: start,
      runningLabel: running.label,
      readyQueue: ordered.slice(1).map((entry) => entry.process.label),
      cpuState: dispatched === 0 && steps.length === 0 ? 'busy' : 'dispatch',
    })

    resultsById.set(running.id, {
      id: running.id,
      label: running.label,
      arrivalTime: running.arrivalTime,
      burstTime: running.burstTime,
      firstStartTime: start,
      completionTime,
      turnaroundTime: completionTime - running.arrivalTime,
      waitingTime: start - running.arrivalTime,
      responseTime: start - running.arrivalTime,
    })

    dispatched++
    currentTime = completionTime
  }

  if (steps.length > 0) {
    steps.push({ time: currentTime, runningLabel: null, readyQueue: [], cpuState: 'idle' })
  }

  const results = processes.map((process) => resultsById.get(process.id)!)
  const makespan = timeline[timeline.length - 1]?.end ?? 0

  return {
    timeline,
    results,
    averages: {
      turnaroundTime: average(results.map((result) => result.turnaroundTime)),
      waitingTime: average(results.map((result) => result.waitingTime)),
      responseTime: average(results.map((result) => result.responseTime)),
    },
    steps,
    decisions,
    makespan,
  }
}
