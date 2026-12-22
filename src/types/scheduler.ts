export type AlgorithmId =
  | 'fcfs'
  | 'sjf-nonpreemptive'
  | 'sjf-preemptive'
  | 'priority-nonpreemptive'
  | 'priority-preemptive'
  | 'round-robin'
  | 'hrn'

export type AlgorithmGroup = 'basic' | 'shortest' | 'priority' | 'fairness'

export interface AlgorithmDefinition {
  id: AlgorithmId
  name: string
  shortName: string
  group: AlgorithmGroup
  /** Whether process rows must expose a priority value. */
  requiresPriority: boolean
  /** Whether the algorithm exposes an extra parameter panel. */
  parameter: 'none' | 'priority' | 'time-quantum'
}

export type InputMode = 'quick' | 'interactive'

export interface ProcessRow {
  id: string
  label: string
  arrivalTime: number
  burstTime: number
  priority: number
}

export type SimulationStatus = 'initial' | 'ready' | 'running' | 'paused' | 'completed'

export interface TimelineSegment {
  id: string
  label: string
  start: number
  end: number
}

export interface SimulationStep {
  time: number
  runningLabel: string | null
  readyQueue: string[]
  cpuState: 'idle' | 'busy' | 'dispatch'
}

export interface ProcessResult {
  id: string
  label: string
  arrivalTime: number
  burstTime: number
  /** First moment the process receives the CPU (ST). */
  firstStartTime: number
  completionTime: number
  turnaroundTime: number
  waitingTime: number
  responseTime: number
}
