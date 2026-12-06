import { describe, expect, it } from 'vitest'
import { runFcfs } from '../../algorithms/fcfs'
import { buildFcfsChartSteps } from '../fcfs-chart-steps'
import { projectSimulation } from '../simulation-projection'
import type { ProcessRow } from '../../types/scheduler'

function process(id: string, label: string, arrivalTime: number, burstTime: number): ProcessRow {
  return { id, label, arrivalTime, burstTime, priority: 1 }
}

const processes: ProcessRow[] = [
  process('p1', 'P1', 0, 5),
  process('p2', 'P2', 1, 3),
  process('p3', 'P3', 2, 8),
  process('p4', 'P4', 4, 2),
]

describe('buildFcfsChartSteps', () => {
  it('projects to the FCFS main timeline with empty queue at end', () => {
    const result = runFcfs(processes)
    const scenario = buildFcfsChartSteps(processes, result)
    const projected = projectSimulation(scenario.steps)

    expect(
      projected.segments.map((segment) => [segment.processId, segment.startTime, segment.endTime]),
    ).toEqual([
      ['P1', 0, 5],
      ['P2', 5, 8],
      ['P3', 8, 16],
      ['P4', 16, 18],
    ])
    expect(projected.queue).toEqual([])
    expect(projected.pending.size).toBe(0)
    expect(scenario.infoSteps).toHaveLength(scenario.steps.length)
  })

  it('queues waiting arrivals and drops immediate arrivals as pending', () => {
    const result = runFcfs(processes)
    const scenario = buildFcfsChartSteps(processes, result)
    const types = scenario.steps.flatMap((step) => step.actions.map((action) => action.type))

    expect(types).toContain('queue:drop-segment')
    expect(types).toContain('queue:expand-segment')
    expect(types).toContain('gantt:drop-segment')
    expect(types).toContain('gantt:promote-from-queue')
    expect(types).toContain('gantt:expand-segment')
  })

  it('renders idle gaps as IDLE segments', () => {
    const idleProcesses = [process('p1', 'P1', 3, 2), process('p2', 'P2', 10, 4)]
    const result = runFcfs(idleProcesses)
    const scenario = buildFcfsChartSteps(idleProcesses, result)
    const projected = projectSimulation(scenario.steps)

    expect(projected.segments.map((segment) => segment.processId)).toEqual([
      'IDLE',
      'P1',
      'IDLE',
      'P2',
    ])
  })

  it('prefix steps stay valid at every count', () => {
    const result = runFcfs(processes)
    const scenario = buildFcfsChartSteps(processes, result)

    for (let count = 0; count <= scenario.steps.length; count++) {
      expect(() => projectSimulation(scenario.steps, count)).not.toThrow()
    }
  })
})

describe('chronological scenario beats', () => {
  const example: ProcessRow[] = [
    process('p1', 'P1', 0, 3),
    process('p2', 'P2', 0, 2),
    process('p3', 'P3', 6, 3),
    process('p4', 'P4', 8, 1),
  ]

  function beats() {
    const scenario = buildFcfsChartSteps(example, runFcfs(example))
    return scenario.steps
      .filter((step) => step.id !== 'completed')
      .map((step) => {
        const first = step.actions[0]
        const action = first?.type ?? 'none'
        const label =
          first && 'segment' in first
            ? (first as { segment: { processId: string } }).segment.processId
            : ''
        return { id: step.id, key: step.message?.key, action, label }
      })
  }

  it('follows arrival/queue/burst/dispatch/idle order', () => {
    expect(beats().map((beat) => beat.key)).toEqual([
      'arrival',
      'arrivalQueued',
      'burst',
      'dispatch',
      'burst',
      'idle',
      'arrival',
      'burst',
      'arrivalQueued',
      'dispatch',
      'burst',
    ])
  })

  it('emits no highlight actions', () => {
    const scenario = buildFcfsChartSteps(example, runFcfs(example))
    const types = scenario.steps.flatMap((step) => step.actions.map((action) => action.type))
    expect(types).not.toContain('gantt:highlight')
    expect(types).not.toContain('gantt:clear-highlight')
  })

  it('projects to the expected timeline', () => {
    const scenario = buildFcfsChartSteps(example, runFcfs(example))
    const projected = projectSimulation(scenario.steps)
    expect(projected.segments.map((s) => [s.processId, s.startTime, s.endTime])).toEqual([
      ['P1', 0, 3],
      ['P2', 3, 5],
      ['IDLE', 5, 6],
      ['P3', 6, 9],
      ['P4', 9, 10],
    ])
    expect(projected.queue).toEqual([])
  })

  it('every prefix projects without throwing (playable backward/forward)', () => {
    const scenario = buildFcfsChartSteps(example, runFcfs(example))
    for (let count = 0; count <= scenario.steps.length; count++) {
      expect(() => projectSimulation(scenario.steps, count)).not.toThrow()
    }
  })

  it('arrival exactly at completion with empty queue goes to main', () => {
    const procs = [process('p1', 'P1', 0, 3), process('p2', 'P2', 3, 2)]
    const scenario = buildFcfsChartSteps(procs, runFcfs(procs))
    expect(scenario.steps.map((s) => s.message?.key)).toEqual([
      'arrival',
      'burst',
      'arrival',
      'burst',
      'completed',
    ])
    const types = scenario.steps.flatMap((s) => s.actions.map((a) => a.type))
    expect(types).not.toContain('queue:drop-segment')
  })

  it('leading idle renders before first arrival', () => {
    const procs = [process('p1', 'P1', 3, 2)]
    const scenario = buildFcfsChartSteps(procs, runFcfs(procs))
    expect(scenario.steps[0]!.message?.key).toBe('idle')
    const projected = projectSimulation(scenario.steps)
    expect(projected.segments.map((s) => s.processId)).toEqual(['IDLE', 'P1'])
  })
})
