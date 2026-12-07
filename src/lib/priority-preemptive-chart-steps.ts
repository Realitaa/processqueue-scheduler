import { compareArrivalThenInput } from '../algorithms/nonpreemptive-scheduler'
import type { PriorityPreemptiveResult } from '../algorithms/priority-preemptive'
import type { ProcessRow } from '../types/scheduler'
import { buildPreemptiveChartSteps, type PreemptiveChartScenario } from './preemptive-chart-steps'

export type PriorityPreemptiveChartScenario = PreemptiveChartScenario

/** Smallest priority value first; ties by arrival, then input order. */
export function orderByPriorityPreemptive(
  ready: readonly { process: ProcessRow; inputIndex: number; remainingTime: number }[],
) {
  return [...ready].sort(
    (a, b) =>
      a.process.priority - b.process.priority ||
      compareArrivalThenInput(
        { process: a.process, inputIndex: a.inputIndex },
        { process: b.process, inputIndex: b.inputIndex },
      ),
  )
}

export function buildPriorityPreemptiveChartSteps(
  processes: readonly ProcessRow[],
  result: PriorityPreemptiveResult,
): PriorityPreemptiveChartScenario {
  return buildPreemptiveChartSteps(processes, result, {
    orderReady: (ready) => orderByPriorityPreemptive(ready),
    dispatchMessage: (process, start, resumed) => ({
      key: resumed ? 'dispatchPriorityResumed' : 'dispatchPriority',
      params: resumed
        ? { label: process.label, time: start, priority: process.priority }
        : { label: process.label, time: start, priority: process.priority },
    }),
    preemptedMessage: (process, time, remainingTime) => ({
      key: 'preempted',
      params: { label: process.label, time, remaining: remainingTime },
    }),
  })
}
