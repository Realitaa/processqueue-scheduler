import type { AlgorithmId, ProcessRow } from '../types/scheduler'
import { runFcfs } from './fcfs'
import { runHrn } from './hrn'
import type { NonpreemptiveScheduleResult } from './nonpreemptive-scheduler'
import { runPriorityNonpreemptive } from './priority-nonpreemptive'
import { runPriorityPreemptive } from './priority-preemptive'
import { runRoundRobin } from './round-robin'
import { runSjfNonpreemptive } from './sjf-nonpreemptive'
import { runSjfPreemptive } from './sjf-preemptive'

/** Fields shared by every scheduling engine. */
export type ScheduleResult = NonpreemptiveScheduleResult

export function runSchedule(
  id: AlgorithmId,
  processes: readonly ProcessRow[],
  timeQuantum: number,
): ScheduleResult {
  switch (id) {
    case 'fcfs':
      return runFcfs(processes)
    case 'sjf-nonpreemptive':
      return runSjfNonpreemptive(processes)
    case 'sjf-preemptive':
      return runSjfPreemptive(processes)
    case 'priority-nonpreemptive':
      return runPriorityNonpreemptive(processes)
    case 'priority-preemptive':
      return runPriorityPreemptive(processes)
    case 'round-robin':
      return runRoundRobin(processes, timeQuantum)
    case 'hrn':
      return runHrn(processes)
  }
}

/** Times the CPU moves from one process to a different one. */
export function countContextSwitches(result: ScheduleResult): number {
  const labels = result.timeline.map((segment) => segment.label).filter((label) => label !== 'IDLE')
  return labels.filter((label, index) => index > 0 && label !== labels[index - 1]).length
}
