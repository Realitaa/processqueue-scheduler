import type { ProcessResult, ProcessRow, SimulationStep, TimelineSegment } from '../types/scheduler'

/** Mock process configuration used to demonstrate the interface. */
export const MOCK_PROCESSES: ProcessRow[] = [
  { id: 'p1', label: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
  { id: 'p2', label: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
  { id: 'p3', label: 'P3', arrivalTime: 2, burstTime: 8, priority: 4 },
  { id: 'p4', label: 'P4', arrivalTime: 4, burstTime: 2, priority: 3 },
]

/** Mock calculation results. Values are illustrative and not computed in Stage 1. */
export const MOCK_RESULTS: ProcessResult[] = [
  {
    id: 'p1',
    label: 'P1',
    arrivalTime: 0,
    burstTime: 5,
    completionTime: 13,
    turnaroundTime: 13,
    waitingTime: 8,
    responseTime: 0,
  },
  {
    id: 'p2',
    label: 'P2',
    arrivalTime: 1,
    burstTime: 3,
    completionTime: 6,
    turnaroundTime: 5,
    waitingTime: 2,
    responseTime: 1,
  },
  {
    id: 'p3',
    label: 'P3',
    arrivalTime: 2,
    burstTime: 8,
    completionTime: 21,
    turnaroundTime: 19,
    waitingTime: 11,
    responseTime: 4,
  },
  {
    id: 'p4',
    label: 'P4',
    arrivalTime: 4,
    burstTime: 2,
    completionTime: 8,
    turnaroundTime: 4,
    waitingTime: 2,
    responseTime: 3,
  },
]

export const MOCK_AVERAGES = {
  turnaroundTime: 10.25,
  waitingTime: 5.75,
  responseTime: 2,
}

/** Mock Gantt segments rendered as a static visual placeholder. */
export const MOCK_TIMELINE: TimelineSegment[] = [
  { id: 's1', label: 'P1', start: 0, end: 5 },
  { id: 's2', label: 'P2', start: 5, end: 8 },
  { id: 's3', label: 'P4', start: 8, end: 10 },
  { id: 's4', label: 'P3', start: 10, end: 18 },
  { id: 's5', label: 'P1', start: 18, end: 21 },
]

export const MOCK_TIMELINE_END = 21

/** Mock step data used by the simulation information panel. */
export const MOCK_STEPS: SimulationStep[] = [
  { time: 0, runningLabel: 'P1', readyQueue: [], cpuState: 'busy' },
  { time: 5, runningLabel: 'P2', readyQueue: ['P3', 'P4'], cpuState: 'dispatch' },
  { time: 8, runningLabel: 'P4', readyQueue: ['P3'], cpuState: 'dispatch' },
  { time: 10, runningLabel: 'P3', readyQueue: [], cpuState: 'busy' },
  { time: 18, runningLabel: 'P1', readyQueue: [], cpuState: 'dispatch' },
]

export const MOCK_INITIAL_PROCESS_COUNT = MOCK_PROCESSES.length

export const PROCESS_COUNT_MIN = 3
export const PROCESS_COUNT_MAX = 10

export const DEFAULT_TIME_QUANTUM = 2
