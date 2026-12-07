import { orderByResponseRatio } from '../algorithms/hrn'
import type { HrnResult } from '../algorithms/hrn'
import type { ProcessRow } from '../types/scheduler'
import {
  buildNonpreemptiveChartSteps,
  type NonpreemptiveChartScenario,
} from './nonpreemptive-chart-steps'

export type HrnChartScenario = NonpreemptiveChartScenario

export function buildHrnChartSteps(
  processes: readonly ProcessRow[],
  result: HrnResult,
): HrnChartScenario {
  return buildNonpreemptiveChartSteps(processes, result, {
    orderReady: (ready, time) => orderByResponseRatio(ready, time),
    dispatchMessage: (process, start) => ({
      key: 'dispatchHighestRatio',
      params: { label: process.label, time: start },
    }),
  })
}
