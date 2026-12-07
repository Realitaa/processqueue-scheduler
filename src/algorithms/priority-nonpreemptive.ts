import type { ProcessRow } from '../types/scheduler'
import {
  compareArrivalThenInput,
  runNonpreemptive,
  type NonpreemptiveScheduleResult,
  type ScheduledProcess,
} from './nonpreemptive-scheduler'

export type PriorityNonpreemptiveResult = NonpreemptiveScheduleResult

/** Smallest priority value first; ties by arrival, then input order. */
export function orderByPriority(ready: readonly ScheduledProcess[]): ScheduledProcess[] {
  return [...ready].sort(
    (a, b) => a.process.priority - b.process.priority || compareArrivalThenInput(a, b),
  )
}

/**
 * Priority Scheduling, non-preemptive. When the CPU frees, the arrived
 * process with the highest priority (smallest numeric value) runs to
 * completion.
 */
export function runPriorityNonpreemptive(
  processes: readonly ProcessRow[],
): PriorityNonpreemptiveResult {
  return runNonpreemptive(processes, (ready) => orderByPriority(ready))
}
