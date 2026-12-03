import type { AlgorithmDefinition, AlgorithmId } from '../types/scheduler'

export const ALGORITHMS: AlgorithmDefinition[] = [
  {
    id: 'fcfs',
    name: 'First Come First Serve',
    shortName: 'FCFS',
    group: 'basic',
    requiresPriority: false,
    parameter: 'none',
  },
  {
    id: 'sjf-nonpreemptive',
    name: 'Shortest Job First — Non-preemptive',
    shortName: 'SJF (NP)',
    group: 'shortest',
    requiresPriority: false,
    parameter: 'none',
  },
  {
    id: 'sjf-preemptive',
    name: 'Shortest Job First — Preemptive',
    shortName: 'SJF (P)',
    group: 'shortest',
    requiresPriority: false,
    parameter: 'none',
  },
  {
    id: 'priority-nonpreemptive',
    name: 'Priority Scheduling — Non-preemptive',
    shortName: 'Priority (NP)',
    group: 'priority',
    requiresPriority: true,
    parameter: 'priority',
  },
  {
    id: 'priority-preemptive',
    name: 'Priority Scheduling — Preemptive',
    shortName: 'Priority (P)',
    group: 'priority',
    requiresPriority: true,
    parameter: 'priority',
  },
  {
    id: 'round-robin',
    name: 'Round Robin',
    shortName: 'RR',
    group: 'fairness',
    requiresPriority: false,
    parameter: 'time-quantum',
  },
  {
    id: 'hrn',
    name: 'Highest Response Ratio Next',
    shortName: 'HRN',
    group: 'fairness',
    requiresPriority: false,
    parameter: 'none',
  },
]

export const ALGORITHM_GROUPS: {
  id: AlgorithmDefinition['group']
  algorithms: AlgorithmDefinition[]
}[] = (['basic', 'shortest', 'priority', 'fairness'] as const).map((group) => ({
  id: group,
  algorithms: ALGORITHMS.filter((algorithm) => algorithm.group === group),
}))

export function getAlgorithm(id: AlgorithmId): AlgorithmDefinition {
  const algorithm = ALGORITHMS.find((item) => item.id === id)

  if (!algorithm) {
    throw new Error(`Unknown scheduling algorithm: ${id}`)
  }

  return algorithm
}
