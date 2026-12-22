import type {
  ProcessResult,
  ProcessRow,
  SchedulingDecision,
  SimulationStep,
  TimelineSegment,
} from '../types/scheduler'
import { toCandidate } from './decisions'
import { compareArrivalThenInput, type ScheduledProcess } from './nonpreemptive-scheduler'

export interface PreemptiveRun {
  process: ProcessRow
  inputIndex: number
  start: number
  end: number
  /** Remaining burst after this slice; 0 when the slice completes the process. */
  remainingAfter: number
}

export interface PreemptiveScheduleResult {
  /** Execution slices in chronological order, including IDLE gaps. */
  timeline: TimelineSegment[]
  /** Per-dispatch execution slices. A process appears once per slice. */
  runs: PreemptiveRun[]
  /** Per-process metrics in input order. */
  results: ProcessResult[]
  averages: {
    turnaroundTime: number
    waitingTime: number
    responseTime: number
  }
  /** Dispatch/preemption-boundary snapshots for playback. */
  steps: SimulationStep[]
  /** Every selection the scheduler made, in chronological order. */
  decisions: SchedulingDecision[]
  /** CPU finish time. Equals timeline end; 0 for empty input. */
  makespan: number
}

/**
 * Selection key for a ready process; lower wins. Implementations must be
 * deterministic (ties resolved by the engine: arrival, then input order).
 */
export type PreemptionKey = (
  entry: ScheduledProcess,
  remainingTime: number,
  currentTime: number,
) => number

function average(values: number[]): number {
  if (values.length === 0) return 0
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

/**
 * Shared preemptive dispatch loop. The running process keeps the CPU until
 * it completes or an arrival-time decision finds a strictly better key
 * among ready processes; equal keys never preempt the incumbent. Slice
 * boundaries only occur at arrivals and completions, so a continued slice
 * stays a single timeline segment.
 */
export function runPreemptive(
  processes: readonly ProcessRow[],
  keyOf: PreemptionKey,
): PreemptiveScheduleResult {
  const entries: ScheduledProcess[] = processes.map((process, inputIndex) => ({
    process,
    inputIndex,
  }))
  const byArrival = [...entries].sort(compareArrivalThenInput)

  const timeline: TimelineSegment[] = []
  const runs: PreemptiveRun[] = []
  const steps: SimulationStep[] = []
  const decisions: SchedulingDecision[] = []
  const remainingById = new Map(entries.map((entry) => [entry.process.id, entry.process.burstTime]))
  const firstStartById = new Map<string, number>()
  const completionById = new Map<string, number>()
  let ready: ScheduledProcess[] = []

  let currentTime = 0
  let arrivalIndex = 0
  let segmentCounter = 0
  let completed = 0
  let running: ScheduledProcess | null = null
  let sliceStart = 0
  /** The re-dispatch right after a preemption is the same decision, not a new one. */
  let decisionRecorded = false

  function orderReady(list: readonly ScheduledProcess[], time: number): ScheduledProcess[] {
    return [...list].sort(
      (a, b) =>
        keyOf(a, remainingById.get(a.process.id)!, time) -
          keyOf(b, remainingById.get(b.process.id)!, time) || compareArrivalThenInput(a, b),
    )
  }

  function enqueueArrivals(upTo: number) {
    while (
      arrivalIndex < byArrival.length &&
      byArrival[arrivalIndex]!.process.arrivalTime <= upTo
    ) {
      ready.push(byArrival[arrivalIndex]!)
      arrivalIndex++
    }
  }

  function recordDecision(
    kind: SchedulingDecision['kind'],
    chosen: ScheduledProcess,
    ordered: readonly ScheduledProcess[],
  ) {
    decisions.push({
      time: currentTime,
      kind,
      chosenId: chosen.process.id,
      runningId: kind === 'preemption-check' ? running!.process.id : null,
      candidates: ordered.map((entry) =>
        toCandidate(entry.process, currentTime, remainingById.get(entry.process.id)),
      ),
    })
  }

  function pushSlice(end: number, remainingAfter: number) {
    const process = running!.process
    runs.push({
      process,
      inputIndex: running!.inputIndex,
      start: sliceStart,
      end,
      remainingAfter,
    })
    timeline.push({ id: `s${++segmentCounter}`, label: process.label, start: sliceStart, end })
  }

  while (completed < entries.length) {
    if (!running) {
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
      if (!decisionRecorded) recordDecision('dispatch', ordered[0]!, ordered)
      decisionRecorded = false
      running = ordered[0]!
      ready = ready.filter((entry) => entry !== running)
      sliceStart = currentTime
      if (!firstStartById.has(running.process.id)) {
        firstStartById.set(running.process.id, currentTime)
      }
      steps.push({
        time: currentTime,
        runningLabel: running.process.label,
        readyQueue: ordered.slice(1).map((entry) => entry.process.label),
        cpuState: 'dispatch',
      })

      if (remainingById.get(running.process.id)! <= 0) {
        completionById.set(running.process.id, currentTime)
        completed++
        running = null
        continue
      }
    }

    const nextArrival =
      arrivalIndex < byArrival.length ? byArrival[arrivalIndex]!.process.arrivalTime : Infinity
    const sliceEnd = Math.min(currentTime + remainingById.get(running.process.id)!, nextArrival)
    const remainingAfter = remainingById.get(running.process.id)! - (sliceEnd - currentTime)
    remainingById.set(running.process.id, remainingAfter)
    currentTime = sliceEnd
    enqueueArrivals(currentTime)

    if (remainingAfter <= 0) {
      pushSlice(currentTime, 0)
      completionById.set(running.process.id, currentTime)
      completed++
      running = null
      continue
    }

    // Arrival instant with CPU still busy: preempt only on a strictly
    // better key; ties keep the incumbent running (slice continues).
    const ordered = orderReady([running, ...ready], currentTime)
    const best = ordered[0]!
    const preempts =
      best !== running &&
      keyOf(best, remainingById.get(best.process.id)!, currentTime) <
        keyOf(running, remainingById.get(running.process.id)!, currentTime)
    recordDecision('preemption-check', preempts ? best : running, ordered)
    if (preempts) {
      decisionRecorded = true
      pushSlice(currentTime, remainingAfter)
      steps.push({
        time: currentTime,
        runningLabel: running.process.label,
        readyQueue: ordered.map((entry) => entry.process.label),
        cpuState: 'dispatch',
      })
      ready.push(running)
      running = null
    }
  }

  if (steps.length > 0) {
    steps.push({ time: currentTime, runningLabel: null, readyQueue: [], cpuState: 'idle' })
  }

  const results: ProcessResult[] = processes.map((process) => {
    const completionTime = completionById.get(process.id)!
    const turnaroundTime = completionTime - process.arrivalTime
    const firstStartTime = firstStartById.get(process.id)!
    return {
      id: process.id,
      label: process.label,
      arrivalTime: process.arrivalTime,
      burstTime: process.burstTime,
      firstStartTime,
      completionTime,
      turnaroundTime,
      waitingTime: turnaroundTime - process.burstTime,
      responseTime: firstStartTime - process.arrivalTime,
    }
  })
  const makespan = timeline[timeline.length - 1]?.end ?? 0

  return {
    timeline,
    runs,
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
