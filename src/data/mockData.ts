import type { ProcessRow } from '../types/scheduler'

/** Default process configuration used to demonstrate the interface. */
export const MOCK_PROCESSES: ProcessRow[] = [
  { id: 'p1', label: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
  { id: 'p2', label: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
  { id: 'p3', label: 'P3', arrivalTime: 2, burstTime: 8, priority: 4 },
  { id: 'p4', label: 'P4', arrivalTime: 4, burstTime: 2, priority: 3 },
]

export const MOCK_INITIAL_PROCESS_COUNT = MOCK_PROCESSES.length

export const PROCESS_COUNT_MIN = 3
export const PROCESS_COUNT_MAX = 10

export const DEFAULT_TIME_QUANTUM = 2
