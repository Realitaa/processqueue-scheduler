import { countContextSwitches, runSchedule } from '../algorithms'
import { ALGORITHMS } from '../data/algorithmMetadata'
import type { AlgorithmId, ProcessRow } from '../types/scheduler'

export type ComparisonMetric = 'turnaroundTime' | 'waitingTime' | 'responseTime' | 'contextSwitches'

export interface ComparisonRow {
  id: AlgorithmId
  name: string
  shortName: string
  values: Record<ComparisonMetric, number>
  /** Metrics where no other algorithm scores lower. */
  best: ComparisonMetric[]
}

export const COMPARISON_METRICS: ComparisonMetric[] = [
  'turnaroundTime',
  'waitingTime',
  'responseTime',
  'contextSwitches',
]

/** Runs every algorithm on the same input. Lower is better for all metrics. */
export function compareAlgorithms(
  processes: readonly ProcessRow[],
  timeQuantum: number,
): ComparisonRow[] {
  const rows = ALGORITHMS.map(({ id, name, shortName }) => {
    const result = runSchedule(id, processes, timeQuantum)
    return {
      id,
      name,
      shortName,
      values: { ...result.averages, contextSwitches: countContextSwitches(result) },
    }
  })
  const lowest = (metric: ComparisonMetric) => Math.min(...rows.map((row) => row.values[metric]))
  return rows.map((row) => ({
    ...row,
    best: COMPARISON_METRICS.filter((metric) => row.values[metric] === lowest(metric)),
  }))
}
