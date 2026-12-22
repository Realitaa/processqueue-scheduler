import type { AlgorithmId, ProcessRow } from '../types/scheduler'

export type LearningCaseId =
  | 'rrSimultaneous'
  | 'rrStaggered'
  | 'rrExercise'
  | 'rrSmallQuantum'
  | 'convoy'
  | 'sjfPreemption'
  | 'starvation'
  | 'hrnBalance'

/** Prepared experiment. Text lives under `cases.items.<id>` in the locales. */
export interface LearningCase {
  id: LearningCaseId
  algorithmId: AlgorithmId
  processes: ProcessRow[]
  timeQuantum?: number
  /** Opens directly in Prediction Mode. */
  startsPrediction?: boolean
}

/** Rows are [arrival, burst, priority]. */
function rows(...data: [number, number, number?][]): ProcessRow[] {
  return data.map(([arrivalTime, burstTime, priority = 1], index) => ({
    id: `p${index + 1}`,
    label: `P${index + 1}`,
    arrivalTime,
    burstTime,
    priority,
  }))
}

export const LEARNING_CASES: LearningCase[] = [
  // The first three use the data of the course's Round Robin lecture (P-10).
  {
    id: 'rrSimultaneous',
    algorithmId: 'round-robin',
    timeQuantum: 3,
    processes: rows([0, 10], [0, 5], [0, 8], [0, 6]),
  },
  {
    id: 'rrStaggered',
    algorithmId: 'round-robin',
    timeQuantum: 2,
    processes: rows([0, 5], [1, 4], [2, 2], [3, 3]),
  },
  {
    id: 'rrExercise',
    algorithmId: 'round-robin',
    timeQuantum: 2,
    startsPrediction: true,
    processes: rows([0, 8], [1, 5], [2, 3], [3, 6]),
  },
  {
    id: 'rrSmallQuantum',
    algorithmId: 'round-robin',
    timeQuantum: 1,
    processes: rows([0, 6], [0, 4], [0, 5]),
  },
  { id: 'convoy', algorithmId: 'fcfs', processes: rows([0, 24], [0, 3], [0, 3]) },
  {
    id: 'sjfPreemption',
    algorithmId: 'sjf-preemptive',
    processes: rows([0, 8], [1, 4], [2, 9], [3, 5]),
  },
  {
    id: 'starvation',
    algorithmId: 'priority-preemptive',
    processes: rows([0, 4, 5], [1, 4, 1], [3, 4, 2], [6, 4, 1], [10, 4, 2]),
  },
  { id: 'hrnBalance', algorithmId: 'hrn', processes: rows([0, 6], [1, 8], [5, 4], [12, 2]) },
]

export function getLearningCase(id: LearningCaseId): LearningCase {
  return LEARNING_CASES.find((item) => item.id === id)!
}

/** Case whose process data equals the current input, if any. */
export function findMatchingCase(processes: readonly ProcessRow[]): LearningCase | null {
  return (
    LEARNING_CASES.find(
      (item) =>
        item.processes.length === processes.length &&
        item.processes.every((row, index) => {
          const other = processes[index]!
          return (
            row.arrivalTime === other.arrivalTime &&
            row.burstTime === other.burstTime &&
            row.priority === other.priority
          )
        }),
    ) ?? null
  )
}
