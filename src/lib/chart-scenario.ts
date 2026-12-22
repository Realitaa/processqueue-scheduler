import type { ScheduleResult } from '../algorithms'
import type { PreemptiveScheduleResult } from '../algorithms/preemptive-scheduler'
import type { AlgorithmId, ProcessRow, SimulationStep } from '../types/scheduler'
import type { ChartSimulationStep } from '../types/simulation'
import { buildFcfsChartSteps } from './fcfs-chart-steps'
import { buildHrnChartSteps } from './hrn-chart-steps'
import { buildPriorityNonpreemptiveChartSteps } from './priority-nonpreemptive-chart-steps'
import { buildPriorityPreemptiveChartSteps } from './priority-preemptive-chart-steps'
import { buildRoundRobinChartSteps } from './round-robin-chart-steps'
import { buildSjfNonpreemptiveChartSteps } from './sjf-nonpreemptive-chart-steps'
import { buildSjfPreemptiveChartSteps } from './sjf-preemptive-chart-steps'

export interface ChartScenario {
  steps: ChartSimulationStep[]
  /** Playback info snapshots aligned 1:1 with `steps`. */
  infoSteps: SimulationStep[]
}

/** Builds playback steps for a result produced by `runSchedule` with the same `id`. */
export function buildChartScenario(
  id: AlgorithmId,
  processes: readonly ProcessRow[],
  result: ScheduleResult,
  timeQuantum: number,
): ChartScenario {
  const rows = [...processes]
  switch (id) {
    case 'fcfs':
      return buildFcfsChartSteps(rows, result)
    case 'sjf-nonpreemptive':
      return buildSjfNonpreemptiveChartSteps(rows, result)
    case 'sjf-preemptive':
      return buildSjfPreemptiveChartSteps(rows, result as PreemptiveScheduleResult)
    case 'priority-nonpreemptive':
      return buildPriorityNonpreemptiveChartSteps(rows, result)
    case 'priority-preemptive':
      return buildPriorityPreemptiveChartSteps(rows, result as PreemptiveScheduleResult)
    case 'hrn':
      return buildHrnChartSteps(rows, result)
    case 'round-robin':
      return buildRoundRobinChartSteps(rows, result as PreemptiveScheduleResult, timeQuantum)
  }
}
