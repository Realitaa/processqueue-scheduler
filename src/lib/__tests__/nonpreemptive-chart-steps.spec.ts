import { describe, expect, it } from 'vitest'
import { runHrn } from '../../algorithms/hrn'
import { runPriorityNonpreemptive } from '../../algorithms/priority-nonpreemptive'
import { runSjfNonpreemptive } from '../../algorithms/sjf-nonpreemptive'
import { buildHrnChartSteps } from '../hrn-chart-steps'
import { buildPriorityNonpreemptiveChartSteps } from '../priority-nonpreemptive-chart-steps'
import { buildSjfNonpreemptiveChartSteps } from '../sjf-nonpreemptive-chart-steps'
import { projectSimulation } from '../simulation-projection'
import type { ProcessRow } from '../../types/scheduler'

function process(
  id: string,
  label: string,
  arrivalTime: number,
  burstTime: number,
  priority = 1,
): ProcessRow {
  return { id, label, arrivalTime, burstTime, priority }
}

const classic: ProcessRow[] = [
  process('p1', 'P1', 0, 5),
  process('p2', 'P2', 1, 3),
  process('p3', 'P3', 2, 8),
  process('p4', 'P4', 4, 2),
]

const scenarios = [
  {
    name: 'SJF',
    build: (p: ProcessRow[]) => buildSjfNonpreemptiveChartSteps(p, runSjfNonpreemptive(p)),
    expectedTimeline: [
      ['P1', 0, 5],
      ['P4', 5, 7],
      ['P2', 7, 10],
      ['P3', 10, 18],
    ],
  },
  {
    name: 'Priority',
    build: (p: ProcessRow[]) =>
      buildPriorityNonpreemptiveChartSteps(p, runPriorityNonpreemptive(p)),
    // classic priorities all default to 1 -> arrival order (FCFS order)
    expectedTimeline: [
      ['P1', 0, 5],
      ['P2', 5, 8],
      ['P3', 8, 16],
      ['P4', 16, 18],
    ],
  },
  {
    name: 'HRN',
    build: (p: ProcessRow[]) => buildHrnChartSteps(p, runHrn(p)),
    // t=5 ratios: P2 7/3 > P4 3/2 > P3 11/8 -> P2. t=8: P4 (6/2) > P3 (14/8) -> P4.
    expectedTimeline: [
      ['P1', 0, 5],
      ['P2', 5, 8],
      ['P4', 8, 10],
      ['P3', 10, 18],
    ],
  },
] as const

for (const scenario of scenarios) {
  describe(`${scenario.name} chart steps`, () => {
    it('projects to the expected timeline with empty queue at end', () => {
      const built = scenario.build(classic)
      const projected = projectSimulation(built.steps)
      expect(projected.segments.map((s) => [s.processId, s.startTime, s.endTime])).toEqual(
        scenario.expectedTimeline,
      )
      expect(projected.queue).toEqual([])
      expect(projected.pending.size).toBe(0)
      expect(built.infoSteps).toHaveLength(built.steps.length)
    })

    it('emits queue:set-slots so lane order matches selection order', () => {
      const built = scenario.build(classic)
      const types = built.steps.flatMap((step) => step.actions.map((a) => a.type))
      expect(types).toContain('queue:set-slots')
      expect(types).toContain('gantt:promote-from-queue')
    })

    it('every prefix projects without throwing (seek/reverse-safe)', () => {
      const built = scenario.build(classic)
      for (let count = 0; count <= built.steps.length; count++) {
        expect(() => projectSimulation(built.steps, count)).not.toThrow()
      }
    })

    it('renders idle gaps as IDLE segments', () => {
      const idleProcesses = [process('p1', 'P1', 3, 2), process('p2', 'P2', 10, 4)]
      const built = scenario.build(idleProcesses)
      const projected = projectSimulation(built.steps)
      expect(projected.segments.map((s) => s.processId)).toEqual(['IDLE', 'P1', 'IDLE', 'P2'])
    })
  })
}

describe('queue lane ordering reflects selection criteria', () => {
  it('SJF: shortest waiting job is lane 0 after arrivals while P1 runs', () => {
    const built = buildSjfNonpreemptiveChartSteps(classic, runSjfNonpreemptive(classic))
    // After P4 arrival (the reorder beat), projected lanes: P4 front.
    const reorderIndex = built.steps.findIndex((step) => step.id === 'p4-arrival')
    expect(reorderIndex).toBeGreaterThanOrEqual(0)
    const projected = projectSimulation(built.steps, reorderIndex + 1)
    const laneOf = (id: string) => projected.queue.find((s) => s.id === id)?.lane
    expect(laneOf('p4-segment')).toBe(0)
    expect(laneOf('p2-segment')).toBe(1)
    expect(laneOf('p3-segment')).toBe(2)
  })

  it('Priority: highest-priority waiting job is lane 0', () => {
    const processes = [
      process('p1', 'P1', 0, 5, 3),
      process('p2', 'P2', 1, 3, 1),
      process('p3', 'P3', 2, 8, 2),
    ]
    const built = buildPriorityNonpreemptiveChartSteps(
      processes,
      runPriorityNonpreemptive(processes),
    )
    const reorderIndex = built.steps.findIndex((step) => step.id === 'p3-arrival')
    const projected = projectSimulation(built.steps, reorderIndex + 1)
    expect(projected.queue.map((s) => [s.id, s.lane])).toEqual([
      ['p2-segment', 0],
      ['p3-segment', 1],
    ])
    // Dispatch after P1 promotes P2 with priority message.
    const dispatch = built.steps.find((step) => step.message?.key === 'dispatchPriority')
    expect(dispatch?.message?.params).toMatchObject({ label: 'P2', priority: 1 })
  })

  it('HRN: dispatch message marks highest-ratio promotion', () => {
    const processes = [
      process('p1', 'P1', 0, 3),
      process('p2', 'P2', 1, 5),
      process('p3', 'P3', 2, 3),
    ]
    const built = buildHrnChartSteps(processes, runHrn(processes))
    const dispatch = built.steps.find((step) => step.message?.key === 'dispatchHighestRatio')
    expect(dispatch?.message?.params).toMatchObject({ label: 'P2' })
    const projected = projectSimulation(built.steps)
    expect(projected.segments.map((s) => s.processId)).toEqual(['P1', 'P2', 'P3'])
  })
})
