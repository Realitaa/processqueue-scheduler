import type { SchedulingDecision, SimulationStep, TimelineSegment } from '../types/scheduler'
import type { ChartSimulationStep } from '../types/simulation'

export interface DecisionPoint {
  id: string
  decision: SchedulingDecision
  /** Completed-step count at which a prediction must be asked, before any step gives it away. */
  stopIndex: number
  /** Completed-step count from which the decision may be explained. */
  revealIndex: number
}

/** Steps that draw an execution slice at its full length. */
function drawsSlice(step: ChartSimulationStep): boolean {
  return (
    step.message?.key === 'burst' ||
    step.actions.some((action) => action.type === 'gantt:promote-from-queue')
  )
}

/**
 * Maps scheduler decisions onto playback steps.
 *
 * A dispatch is asked before the first step at its instant. A preemption
 * check is asked earlier, before the running slice is drawn: the slice's
 * length already shows whether the arrival will interrupt it.
 */
export function buildDecisionPoints(
  decisions: readonly SchedulingDecision[],
  timeline: readonly TimelineSegment[],
  steps: readonly ChartSimulationStep[],
  infoSteps: readonly SimulationStep[],
): DecisionPoint[] {
  const points: DecisionPoint[] = []

  for (const decision of decisions) {
    const firstAtTime = infoSteps.findIndex((info) => info.time >= decision.time)
    if (firstAtTime < 0) continue

    let stopIndex = firstAtTime
    if (decision.kind === 'preemption-check') {
      const slice = timeline.find(
        (segment) => segment.start < decision.time && decision.time <= segment.end,
      )
      const drawIndex = steps.findIndex(
        (step, index) => infoSteps[index]!.time === slice?.start && drawsSlice(step),
      )
      if (drawIndex >= 0) stopIndex = Math.min(stopIndex, drawIndex)
    }

    points.push({
      id: `${decision.kind}-${decision.time}`,
      decision,
      stopIndex,
      revealIndex: firstAtTime + 1,
    })
  }

  return points.sort((a, b) => a.stopIndex - b.stopIndex || a.decision.time - b.decision.time)
}

/** Only decisions with a real choice are worth predicting. */
export function isPredictable(point: DecisionPoint): boolean {
  return point.decision.candidates.length > 1
}

/** Latest decision already visible after `stepIndex` completed steps. */
export function latestDecision(
  points: readonly DecisionPoint[],
  stepIndex: number,
): SchedulingDecision | null {
  let latest: SchedulingDecision | null = null
  for (const { decision, revealIndex } of points) {
    if (revealIndex <= stepIndex && (!latest || decision.time > latest.time)) latest = decision
  }
  return latest
}
