import { describe, expect, it } from 'vitest'
import { runRoundRobin } from '../../algorithms/round-robin'
import { buildRoundRobinChartSteps } from '../round-robin-chart-steps'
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

const processes: ProcessRow[] = [
  process('p1', 'P1', 0, 5),
  process('p2', 'P2', 0, 3),
  process('p3', 'P3', 0, 1),
]

describe('Round Robin chart steps', () => {
  it('projects to domain timeline with empty queue at end', () => {
    const result = runRoundRobin(processes, 2)
    const built = buildRoundRobinChartSteps(processes, result, 2)
    const projected = projectSimulation(built.steps)
    expect(projected.segments.map((s) => [s.processId, s.startTime, s.endTime])).toEqual(
      result.timeline.map((s) => [s.label, s.start, s.end]),
    )
    expect(projected.queue).toEqual([])
    expect(projected.pending.size).toBe(0)
    expect(built.infoSteps).toHaveLength(built.steps.length)
  })

  it('every prefix projects without throwing (seek/reverse-safe)', () => {
    const built = buildRoundRobinChartSteps(processes, runRoundRobin(processes, 2), 2)
    for (let count = 0; count <= built.steps.length; count++) {
      expect(() => projectSimulation(built.steps, count)).not.toThrow()
    }
  })

  it('emits quantumExpired beats and never drops same queue id twice', () => {
    const built = buildRoundRobinChartSteps(processes, runRoundRobin(processes, 2), 2)
    const expired = built.steps.filter((s) => s.message?.key === 'quantumExpired')
    expect(expired.length).toBeGreaterThan(0)
    expect(expired[0]!.message?.params).toMatchObject({ label: 'P1', remaining: 3 })
    const drops: string[] = []
    for (const step of built.steps) {
      for (const action of step.actions) {
        if (action.type === 'queue:drop-segment') drops.push(action.segment.id)
      }
    }
    expect(new Set(drops).size).toBe(drops.length)
    const ids = built.steps.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('repeated slices have unique ids, preserve process identity/color key', () => {
    const result = runRoundRobin(processes, 2)
    const built = buildRoundRobinChartSteps(processes, result, 2)
    const projected = projectSimulation(built.steps)
    const p1Ids = projected.segments.filter((s) => s.processId === 'P1').map((s) => s.id)
    expect(p1Ids.length).toBeGreaterThan(1)
    expect(new Set(p1Ids).size).toBe(p1Ids.length)
    expect(p1Ids.every((id) => id.startsWith('p1-'))).toBe(true)
  })

  it('FIFO lane order after quantum expiry: requeued process goes to back', () => {
    const procs = [process('p1', 'P1', 0, 6), process('p2', 'P2', 1, 2)]
    const result = runRoundRobin(procs, 3)
    const built = buildRoundRobinChartSteps(procs, result, 3)
    const expireIndex = built.steps.findIndex((s) => s.message?.key === 'quantumExpired')
    expect(expireIndex).toBeGreaterThanOrEqual(0)
    const projected = projectSimulation(built.steps, expireIndex + 1)
    const laneOf = (pid: string) => projected.queue.find((s) => s.processId === pid)?.lane
    // P2 arrived t1 during P1 slice; P1 requeues behind P2 at t3.
    expect(laneOf('P2')).toBe(0)
    expect(laneOf('P1')).toBe(1)
  })

  it('boundary arrivals are shown and queued ahead of the preempted process', () => {
    const procs = [
      process('p1', 'P1', 0, 5),
      process('p2', 'P2', 1, 4),
      process('p3', 'P3', 2, 2),
      process('p4', 'P4', 3, 3),
    ]
    const built = buildRoundRobinChartSteps(procs, runRoundRobin(procs, 2), 2)
    const arrival = built.steps.findIndex((s) => s.id === 'p3-arrival')
    const expired = built.steps.findIndex((s) => s.message?.key === 'quantumExpired')
    expect(arrival).toBeLessThan(expired)
    const queue = projectSimulation(built.steps, expired + 1).queue
    expect([...queue].sort((a, b) => a.lane - b.lane).map((s) => s.processId)).toEqual([
      'P2',
      'P3',
      'P1',
    ])
  })

  it('a boundary arrival that runs immediately never shows up in the queue', () => {
    const procs = [process('p1', 'P1', 0, 6), process('p2', 'P2', 3, 1)]
    const result = runRoundRobin(procs, 3)
    const built = buildRoundRobinChartSteps(procs, result, 3)
    for (let count = 0; count <= built.steps.length; count++) {
      expect(projectSimulation(built.steps, count).queue.map((s) => s.processId)).not.toContain(
        'P2',
      )
    }
    const projected = projectSimulation(built.steps)
    expect(projected.segments.map((s) => [s.processId, s.startTime, s.endTime])).toEqual(
      result.timeline.map((s) => [s.label, s.start, s.end]),
    )
    expect(projected.pending.size).toBe(0)
  })

  it('renders idle gaps as IDLE segments', () => {
    const procs = [process('p1', 'P1', 3, 2), process('p2', 'P2', 10, 4)]
    const built = buildRoundRobinChartSteps(procs, runRoundRobin(procs, 2), 2)
    const projected = projectSimulation(built.steps)
    expect(projected.segments.map((s) => s.processId)).toEqual(['IDLE', 'P1', 'IDLE', 'P2', 'P2'])
    expect(projected.queue).toEqual([])
  })

  it('larger quantum produces fewer steps than quantum 1', () => {
    const q1 = buildRoundRobinChartSteps(processes, runRoundRobin(processes, 1), 1)
    const q10 = buildRoundRobinChartSteps(processes, runRoundRobin(processes, 10), 10)
    expect(q1.steps.length).toBeGreaterThan(q10.steps.length)
  })
})
