import { describe, expect, it } from 'vitest'
import { runSchedule } from '../../algorithms'
import { ALGORITHMS } from '../../data/algorithmMetadata'
import type { AlgorithmId, ProcessRow } from '../../types/scheduler'
import { buildChartScenario } from '../chart-scenario'
import { buildDecisionPoints, latestDecision } from '../prediction'
import { projectSimulation } from '../simulation-projection'

function generatedSets(count: number): ProcessRow[][] {
  let seed = 11
  const next = (max: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % max
  return Array.from({ length: count }, () =>
    Array.from({ length: 3 + next(5) }, (_, index) => ({
      id: `p${index + 1}`,
      label: `P${index + 1}`,
      arrivalTime: next(14),
      burstTime: 1 + next(7),
      priority: 1 + next(4),
    })),
  )
}

function build(id: AlgorithmId, processes: ProcessRow[]) {
  const result = runSchedule(id, processes, 2)
  const scenario = buildChartScenario(id, processes, result, 2)
  const points = buildDecisionPoints(
    result.decisions,
    result.timeline,
    scenario.steps,
    scenario.infoSteps,
  )
  return { result, scenario, points }
}

describe.each(ALGORITHMS.map((algorithm) => algorithm.id))('%s decision points', (id) => {
  it('stop before any step that gives the answer away', () => {
    for (const processes of generatedSets(60)) {
      const { result, scenario, points } = build(id, processes)
      expect(points).toHaveLength(result.decisions.length)
      for (const { decision, stopIndex } of points) {
        const shown = projectSimulation(scenario.steps, stopIndex)
        const slice = result.timeline.find(
          (item) => item.start < decision.time && decision.time <= item.end,
        )
        const limit = decision.kind === 'preemption-check' ? slice!.start : decision.time
        expect(Math.max(0, ...shown.segments.map((item) => item.endTime))).toBeLessThanOrEqual(
          limit,
        )
        const starting = [...shown.pending.values()].map((item) => item.startTime)
        expect(starting.every((time) => time < decision.time)).toBe(true)
        const times = scenario.infoSteps.slice(0, stopIndex).map((info) => info.time)
        expect(times.every((time) => time < decision.time)).toBe(true)
      }
    }
  })

  it('are asked chronologically and never explained before being asked', () => {
    for (const processes of generatedSets(60)) {
      const { points } = build(id, processes)
      const times = points.map((point) => point.decision.time)
      expect(times).toEqual([...times].sort((a, b) => a - b))
      for (const point of points) {
        expect(latestDecision(points, point.stopIndex)?.time ?? -1).toBeLessThan(
          point.decision.time,
        )
      }
    }
  })

  it('keep chart playback consistent with the schedule', () => {
    for (const processes of generatedSets(60)) {
      const { result, scenario } = build(id, processes)
      const projected = projectSimulation(scenario.steps)
      expect(projected.segments.map((s) => [s.processId, s.startTime, s.endTime])).toEqual(
        result.timeline.map((s) => [s.label, s.start, s.end]),
      )
      expect(projected.queue).toEqual([])
      expect(projected.pending.size).toBe(0)
    }
  })
})
