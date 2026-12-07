import type { ProcessRow } from '../types/scheduler'
import {
  compareArrivalThenInput,
  runNonpreemptive,
  type NonpreemptiveScheduleResult,
  type ScheduledProcess,
} from './nonpreemptive-scheduler'

export type SjfNonpreemptiveResult = NonpreemptiveScheduleResult

/** Shortest burst first; ties by arrival, then input order. */
export function orderByShortestBurst(ready: readonly ScheduledProcess[]): ScheduledProcess[] {
  return [...ready].sort(
    (a, b) => a.process.burstTime - b.process.burstTime || compareArrivalThenInput(a, b),
  )
}

/**
 * Shortest Job First, non-preemptive. When the CPU frees, the arrived
 * process with the shortest burst time runs to completion.
 */
export function runSjfNonpreemptive(processes: readonly ProcessRow[]): SjfNonpreemptiveResult {
  return runNonpreemptive(processes, (ready) => orderByShortestBurst(ready))
}
