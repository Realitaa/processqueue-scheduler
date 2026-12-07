import type { ProcessRow } from '../types/scheduler'
import { runPreemptive, type PreemptiveScheduleResult } from './preemptive-scheduler'

export type SjfPreemptiveResult = PreemptiveScheduleResult

/**
 * Shortest Remaining Time First (preemptive SJF). At any decision point the
 * arrived process with the shortest remaining time runs; a newly arrived
 * process preempts only when its remaining time is strictly shorter.
 */
export function runSjfPreemptive(processes: readonly ProcessRow[]): SjfPreemptiveResult {
  return runPreemptive(processes, (_entry, remainingTime) => remainingTime)
}
