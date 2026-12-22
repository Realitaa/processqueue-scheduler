import type {
  ProcessResult,
  ProcessRow,
  SchedulingDecision,
  SimulationStep,
  TimelineSegment,
} from '../types/scheduler'
import { toCandidate } from './decisions'
import { compareArrivalThenInput, type ScheduledProcess } from './nonpreemptive-scheduler'
import type { PreemptiveRun, PreemptiveScheduleResult } from './preemptive-scheduler'

export type RoundRobinResult = PreemptiveScheduleResult

function average(values: number[]): number {
  if (values.length === 0) return 0
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

/**
 * Round Robin. Each ready process runs for at most `timeQuantum` units;
 * if it still has remaining burst it rejoins the back of the FIFO Ready
 * Queue. Arrivals up to and including the slice end enqueue ahead of the
 * slice's requeue, so a process arriving exactly at quantum expiry is served
 * before the process that was just preempted.
 */
export function runRoundRobin(
  processes: readonly ProcessRow[],
  timeQuantum: number,
): RoundRobinResult {
  const quantum = Number.isFinite(timeQuantum) && timeQuantum >= 1 ? Math.floor(timeQuantum) : 1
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
  const ready: ScheduledProcess[] = []

  let currentTime = 0
  let arrivalIndex = 0
  let segmentCounter = 0
  let completed = 0

  function enqueueArrivals(upTo: number) {
    while (arrivalIndex < byArrival.length) {
      const arrival = byArrival[arrivalIndex]!.process.arrivalTime
      if (arrival > upTo) break
      ready.push(byArrival[arrivalIndex]!)
      arrivalIndex++
    }
  }

  while (completed < entries.length) {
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

    decisions.push({
      time: currentTime,
      kind: 'dispatch',
      chosenId: ready[0]!.process.id,
      runningId: null,
      candidates: ready.map((entry) =>
        toCandidate(entry.process, currentTime, remainingById.get(entry.process.id)),
      ),
    })
    const running = ready.shift()!
    const process = running.process

    if ((remainingById.get(process.id) ?? 0) <= 0) {
      completionById.set(process.id, currentTime)
      completed++
      continue
    }

    if (!firstStartById.has(process.id)) firstStartById.set(process.id, currentTime)
    const start = currentTime
    const slice = Math.min(quantum, remainingById.get(process.id)!)
    const end = start + slice
    const remainingAfter = remainingById.get(process.id)! - slice
    remainingById.set(process.id, remainingAfter)
    currentTime = end

    runs.push({ process, inputIndex: running.inputIndex, start, end, remainingAfter })
    timeline.push({ id: `s${++segmentCounter}`, label: process.label, start, end })
    steps.push({
      time: start,
      runningLabel: process.label,
      readyQueue: ready.map((entry) => entry.process.label),
      cpuState: 'dispatch',
    })

    // Arrivals up to and including slice end join ahead of the requeue.
    enqueueArrivals(end)

    if (remainingAfter <= 0) {
      completionById.set(process.id, end)
      completed++
    } else {
      ready.push(running)
      steps.push({
        time: end,
        runningLabel: process.label,
        readyQueue: [...ready].map((entry) => entry.process.label),
        cpuState: 'dispatch',
      })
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
