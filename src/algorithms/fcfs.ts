import type {
  ProcessResult,
  ProcessRow,
  SchedulingDecision,
  SimulationStep,
  TimelineSegment,
} from '../types/scheduler'
import { toCandidate } from './decisions'

export interface FcfsResult {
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

function average(values: number[]): number {
  if (values.length === 0) return 0
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

/**
 * First Come First Serve, non-preemptive.
 *
 * Order: arrival time ascending, then input order for ties.
 * Idle gaps become `IDLE` timeline segments.
 */
export function runFcfs(processes: readonly ProcessRow[]): FcfsResult {
  const sorted = processes
    .map((process, inputIndex) => ({ process, inputIndex }))
    .sort((a, b) => a.process.arrivalTime - b.process.arrivalTime || a.inputIndex - b.inputIndex)

  const timeline: TimelineSegment[] = []
  const steps: SimulationStep[] = []
  const decisions: SchedulingDecision[] = []
  const resultsById = new Map<string, ProcessResult>()
  const ready: ProcessRow[] = []

  let currentTime = 0
  let arrivalIndex = 0
  let segmentCounter = 0
  let dispatched = 0

  function enqueueArrivals(upTo: number) {
    while (arrivalIndex < sorted.length && sorted[arrivalIndex]!.process.arrivalTime <= upTo) {
      ready.push(sorted[arrivalIndex]!.process)
      arrivalIndex++
    }
  }

  while (dispatched < sorted.length) {
    enqueueArrivals(currentTime)

    if (ready.length === 0) {
      const nextArrival = sorted[arrivalIndex]!.process.arrivalTime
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

    decisions.push({
      time: currentTime,
      kind: 'dispatch',
      chosenId: ready[0]!.id,
      runningId: null,
      candidates: ready.map((process) => toCandidate(process, currentTime)),
    })
    const running = ready.shift()!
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
      readyQueue: ready.map((process) => process.label),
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
