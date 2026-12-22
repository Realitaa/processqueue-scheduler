import type {
  AlgorithmId,
  DecisionCandidate,
  ProcessRow,
  SchedulingDecision,
} from '../types/scheduler'

/** Value an algorithm compares when it selects a process. */
export type SelectionCriterion =
  | 'arrivalTime'
  | 'burstTime'
  | 'remainingTime'
  | 'priority'
  | 'responseRatio'
  | 'queuePosition'

export const SELECTION_CRITERIA: Record<AlgorithmId, SelectionCriterion> = {
  fcfs: 'arrivalTime',
  'sjf-nonpreemptive': 'burstTime',
  'sjf-preemptive': 'remainingTime',
  'priority-nonpreemptive': 'priority',
  'priority-preemptive': 'priority',
  'round-robin': 'queuePosition',
  hrn: 'responseRatio',
}

export function toCandidate(
  process: ProcessRow,
  time: number,
  remainingTime = process.burstTime,
): DecisionCandidate {
  return {
    id: process.id,
    label: process.label,
    arrivalTime: process.arrivalTime,
    burstTime: process.burstTime,
    remainingTime,
    priority: process.priority,
    responseRatio: (time - process.arrivalTime + process.burstTime) / process.burstTime,
  }
}

export function criterionValue(
  criterion: SelectionCriterion,
  decision: SchedulingDecision,
  candidate: DecisionCandidate,
): number {
  return criterion === 'queuePosition'
    ? decision.candidates.indexOf(candidate) + 1
    : candidate[criterion]
}

export type DecisionReason =
  | { type: 'only'; chosen: DecisionCandidate }
  | {
      type: 'best' | 'tie' | 'keeps-running-tie'
      chosen: DecisionCandidate
      criterion: SelectionCriterion
      value: number
      /** Candidates sharing the winning value, excluding the chosen one. */
      tied: DecisionCandidate[]
    }

/** Explains a recorded decision with the rule of the algorithm that made it. */
export function explainDecision(
  algorithmId: AlgorithmId,
  decision: SchedulingDecision,
): DecisionReason {
  const chosen = decision.candidates.find((candidate) => candidate.id === decision.chosenId)!
  if (decision.candidates.length === 1) return { type: 'only', chosen }

  const criterion = SELECTION_CRITERIA[algorithmId]
  const value = criterionValue(criterion, decision, chosen)
  const tied = decision.candidates.filter(
    (candidate) =>
      candidate !== chosen && criterionValue(criterion, decision, candidate) === value,
  )
  const type =
    tied.length === 0 ? 'best' : decision.runningId === chosen.id ? 'keeps-running-tie' : 'tie'
  return { type, chosen, criterion, value, tied }
}
