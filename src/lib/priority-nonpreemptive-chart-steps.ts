import { orderByPriority } from '../algorithms/priority-nonpreemptive'
import type { PriorityNonpreemptiveResult } from '../algorithms/priority-nonpreemptive'
import type { ProcessRow } from '../types/scheduler'
import {
  buildNonpreemptiveChartSteps,
  type NonpreemptiveChartScenario,
} from './nonpreemptive-chart-steps'

export type PriorityNonpreemptiveChartScenario = NonpreemptiveChartScenario

export function buildPriorityNonpreemptiveChartSteps(
  processes: readonly ProcessRow[],
  result: PriorityNonpreemptiveResult,
): PriorityNonpreemptiveChartScenario {
  return buildNonpreemptiveChartSteps(processes, result, {
    orderReady: (ready) => orderByPriority(ready),
    dispatchMessage: (process, start) => ({
      key: 'dispatchPriority',
      params: { label: process.label, time: start, priority: process.priority },
    }),
  })
}
