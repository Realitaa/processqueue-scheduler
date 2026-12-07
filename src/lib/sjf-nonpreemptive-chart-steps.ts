import { orderByShortestBurst } from '../algorithms/sjf-nonpreemptive'
import type { SjfNonpreemptiveResult } from '../algorithms/sjf-nonpreemptive'
import type { ProcessRow } from '../types/scheduler'
import {
  buildNonpreemptiveChartSteps,
  type NonpreemptiveChartScenario,
} from './nonpreemptive-chart-steps'

export type SjfNonpreemptiveChartScenario = NonpreemptiveChartScenario

export function buildSjfNonpreemptiveChartSteps(
  processes: readonly ProcessRow[],
  result: SjfNonpreemptiveResult,
): SjfNonpreemptiveChartScenario {
  return buildNonpreemptiveChartSteps(processes, result, {
    orderReady: (ready) => orderByShortestBurst(ready),
    dispatchMessage: (process, start) => ({
      key: 'dispatchShortest',
      params: { label: process.label, time: start },
    }),
  })
}
