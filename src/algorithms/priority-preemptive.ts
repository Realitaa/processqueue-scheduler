import type { ProcessRow } from '../types/scheduler'
import { runPreemptive, type PreemptiveScheduleResult } from './preemptive-scheduler'

export type PriorityPreemptiveResult = PreemptiveScheduleResult

/**
 * Priority Scheduling, preemptive. The arrived process with the highest
 * priority (smallest numeric value) runs; a newly arrived process preempts
 * only when its priority is strictly higher. Equal priorities never
 * preempt the incumbent.
 */
export function runPriorityPreemptive(processes: readonly ProcessRow[]): PriorityPreemptiveResult {
  return runPreemptive(processes, (entry) => entry.process.priority)
}
