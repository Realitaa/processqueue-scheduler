import type { ProcessRow } from '../types/scheduler'
import {
  compareArrivalThenInput,
  runNonpreemptive,
  type NonpreemptiveScheduleResult,
  type ScheduledProcess,
} from './nonpreemptive-scheduler'

export type HrnResult = NonpreemptiveScheduleResult

/** Response ratio at a decision time: (waiting + burst) / burst. */
export function responseRatio(entry: ScheduledProcess, currentTime: number): number {
  const waiting = currentTime - entry.process.arrivalTime
  return (waiting + entry.process.burstTime) / entry.process.burstTime
}

/** Highest response ratio first; ties by arrival, then input order. */
export function orderByResponseRatio(
  ready: readonly ScheduledProcess[],
  currentTime: number,
): ScheduledProcess[] {
  return [...ready].sort(
    (a, b) =>
      responseRatio(b, currentTime) - responseRatio(a, currentTime) ||
      compareArrivalThenInput(a, b),
  )
}

/**
 * Highest Response Ratio Next, non-preemptive. When the CPU frees, ratios
 * are recalculated at that moment and the highest-ratio arrived process
 * runs to completion.
 */
export function runHrn(processes: readonly ProcessRow[]): HrnResult {
  return runNonpreemptive(processes, (ready, currentTime) =>
    orderByResponseRatio(ready, currentTime),
  )
}
