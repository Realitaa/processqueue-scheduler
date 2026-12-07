import { compareArrivalThenInput } from '../algorithms/nonpreemptive-scheduler'
import type { SjfPreemptiveResult } from '../algorithms/sjf-preemptive'
import type { ProcessRow } from '../types/scheduler'
import { buildPreemptiveChartSteps, type PreemptiveChartScenario } from './preemptive-chart-steps'

export type SjfPreemptiveChartScenario = PreemptiveChartScenario

/** Shortest remaining time first; ties by arrival, then input order. */
export function orderByRemainingTime(
  ready: readonly { process: ProcessRow; inputIndex: number; remainingTime: number }[],
) {
  return [...ready].sort(
    (a, b) =>
      a.remainingTime - b.remainingTime ||
      compareArrivalThenInput(
        { process: a.process, inputIndex: a.inputIndex },
        { process: b.process, inputIndex: b.inputIndex },
      ),
  )
}

export function buildSjfPreemptiveChartSteps(
  processes: readonly ProcessRow[],
  result: SjfPreemptiveResult,
): SjfPreemptiveChartScenario {
  return buildPreemptiveChartSteps(processes, result, {
    orderReady: (ready) => orderByRemainingTime(ready),
    dispatchMessage: (process, start, resumed, remainingTime) => ({
      key: resumed ? 'dispatchResumed' : 'dispatchShortest',
      params: (resumed
        ? { label: process.label, time: start, remaining: remainingTime }
        : { label: process.label, time: start }) as Record<string, string | number>,
    }),
    preemptedMessage: (process, time, remainingTime) => ({
      key: 'preempted',
      params: { label: process.label, time, remaining: remainingTime },
    }),
  })
}
