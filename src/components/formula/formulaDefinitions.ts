import type { ProcessResult } from '@/types/scheduler'

export type MetricKey = 'turnaroundTime' | 'waitingTime' | 'responseTime'

export type FormulaKey = MetricKey | `average${Capitalize<MetricKey>}`

export type ResultColumnKey = 'label' | 'arrivalTime' | 'burstTime' | 'completionTime' | MetricKey

export interface FormulaDefinition {
  key: FormulaKey
  /** Left-hand symbol shown in calculation lines, e.g. `TAT`. */
  symbol: string
  /** i18n key under `educational.formulas.*`. */
  nameKey: string
  /** i18n key under `educational.formulas.*` for the description. */
  descriptionKey: string
  /** Temml/TeX expression, rendered by `MathFormula`. */
  expression: string
  /** Result columns consumed by this formula (drives cell highlighting). */
  sources: Exclude<ResultColumnKey, 'label'>[]
  /** Numeric substitution line, or null when values are not supplied. */
  substitution: (values: number[], result: ProcessResult[]) => string | null
}

export const FORMULA_DEFINITIONS: FormulaDefinition[] = [
  {
    key: 'turnaroundTime',
    symbol: 'TAT',
    nameKey: 'turnaround',
    descriptionKey: 'turnaroundDescription',
    expression: String.raw`TAT = CT - AT`,
    sources: ['completionTime', 'arrivalTime'],
    substitution: ([ct, at]) => (ct !== undefined && at !== undefined ? `${ct} - ${at}` : null),
  },
  {
    key: 'waitingTime',
    symbol: 'WT',
    nameKey: 'waiting',
    descriptionKey: 'waitingDescription',
    expression: String.raw`WT = TAT - BT`,
    sources: ['turnaroundTime', 'burstTime'],
    substitution: ([tat, bt]) => (tat !== undefined && bt !== undefined ? `${tat} - ${bt}` : null),
  },
  {
    key: 'responseTime',
    symbol: 'RT',
    nameKey: 'response',
    descriptionKey: 'responseDescription',
    expression: String.raw`RT = (CT - BT) - AT`,
    sources: ['completionTime', 'burstTime', 'arrivalTime'],
    substitution: ([ct, bt, at]) =>
      ct !== undefined && bt !== undefined && at !== undefined ? `(${ct} - ${bt}) - ${at}` : null,
  },
  {
    key: 'averageTurnaroundTime',
    symbol: 'Average TAT',
    nameKey: 'averageTurnaround',
    descriptionKey: 'averageTurnaroundDescription',
    expression: String.raw`\text{Average TAT} = \frac{\sum TAT}{n}`,
    sources: ['turnaroundTime'],
    substitution: (values, results) =>
      results.length > 0 ? `(${values.join(' + ')}) / ${results.length}` : null,
  },
  {
    key: 'averageWaitingTime',
    symbol: 'Average WT',
    nameKey: 'averageWaiting',
    descriptionKey: 'averageWaitingDescription',
    expression: String.raw`\text{Average WT} = \frac{\sum WT}{n}`,
    sources: ['waitingTime'],
    substitution: (values, results) =>
      results.length > 0 ? `(${values.join(' + ')}) / ${results.length}` : null,
  },
  {
    key: 'averageResponseTime',
    symbol: 'Average RT',
    nameKey: 'averageResponse',
    descriptionKey: 'averageResponseDescription',
    expression: String.raw`\text{Average RT} = \frac{\sum RT}{n}`,
    sources: ['responseTime'],
    substitution: (values, results) =>
      results.length > 0 ? `(${values.join(' + ')}) / ${results.length}` : null,
  },
]

export const formulaByKey = new Map(FORMULA_DEFINITIONS.map((f) => [f.key, f]))

/** Ordered per-process + average definitions for a metric column. */
export function metricFormulas(key: MetricKey): {
  formula: FormulaDefinition
  average: FormulaDefinition
} {
  const averageKey = `average${key[0]!.toUpperCase()}${key.slice(1)}` as FormulaKey
  return {
    formula: formulaByKey.get(key)!,
    average: formulaByKey.get(averageKey)!,
  }
}
