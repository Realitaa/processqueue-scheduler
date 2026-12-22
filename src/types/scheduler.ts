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

/** A ready process as the scheduler saw it at a decision moment. */
export interface DecisionCandidate {
  id: string
  label: string
  arrivalTime: number
  burstTime: number
  remainingTime: number
  priority: number
  /** (waiting + burst) / burst at the decision time. */
  responseRatio: number
}

export interface SchedulingDecision {
  time: number
  /** `preemption-check`: an arrival made the scheduler re-evaluate a busy CPU. */
  kind: 'dispatch' | 'preemption-check'
  chosenId: string
  /** Process holding the CPU when a `preemption-check` happened. */
  runningId: string | null
  /** Every eligible process in selection order (queue order for Round Robin). */
  candidates: DecisionCandidate[]
}
