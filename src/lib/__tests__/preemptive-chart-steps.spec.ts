import { describe, expect, it } from 'vitest'
import { runPriorityPreemptive } from '../../algorithms/priority-preemptive'
import { runSjfPreemptive } from '../../algorithms/sjf-preemptive'
import { buildPriorityPreemptiveChartSteps } from '../priority-preemptive-chart-steps'
import { buildSjfPreemptiveChartSteps } from '../sjf-preemptive-chart-steps'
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

const srtfProcesses: ProcessRow[] = [
  process('p1', 'P1', 0, 8),
  process('p2', 'P2', 1, 4),
  process('p3', 'P3', 2, 9),
  process('p4', 'P4', 3, 5),
]

const priorityProcesses: ProcessRow[] = [
  process('p1', 'P1', 0, 5, 3),
  process('p2', 'P2', 1, 3, 1),
  process('p3', 'P3', 2, 8, 2),
]

describe('preemptive chart steps', () => {
  it('SRTF projects to domain timeline with empty queue at end', () => {
    const result = runSjfPreemptive(srtfProcesses)
    const built = buildSjfPreemptiveChartSteps(srtfProcesses, result)
    const projected = projectSimulation(built.steps)
    expect(projected.segments.map((s) => [s.processId, s.startTime, s.endTime])).toEqual(
      result.timeline.map((s) => [s.label, s.start, s.end]),
    )
    expect(projected.queue).toEqual([])
    expect(projected.pending.size).toBe(0)
    expect(built.infoSteps).toHaveLength(built.steps.length)
  })

  it('Priority projects to domain timeline with empty queue at end', () => {
    const result = runPriorityPreemptive(priorityProcesses)
    const built = buildPriorityPreemptiveChartSteps(priorityProcesses, result)
    const projected = projectSimulation(built.steps)
    expect(projected.segments.map((s) => [s.processId, s.startTime, s.endTime])).toEqual(
      result.timeline.map((s) => [s.label, s.start, s.end]),
    )
    expect(projected.queue).toEqual([])
    expect(built.infoSteps).toHaveLength(built.steps.length)
  })

  it('every prefix projects without throwing (seek/reverse-safe)', () => {
    for (const built of [
      buildSjfPreemptiveChartSteps(srtfProcesses, runSjfPreemptive(srtfProcesses)),
      buildPriorityPreemptiveChartSteps(
        priorityProcesses,
        runPriorityPreemptive(priorityProcesses),
      ),
    ]) {
      for (let count = 0; count <= built.steps.length; count++) {
        expect(() => projectSimulation(built.steps, count)).not.toThrow()
      }
    }
  })

  it('emits preempt beats with remaining time and resume beats', () => {
    const built = buildSjfPreemptiveChartSteps(srtfProcesses, runSjfPreemptive(srtfProcesses))
    const preempted = built.steps.filter((s) => s.message?.key === 'preempted')
    expect(preempted).toHaveLength(1)
    expect(preempted[0]!.message?.params).toMatchObject({ label: 'P1', time: 1, remaining: 7 })
    const resumed = built.steps.filter((s) => s.message?.key === 'dispatchResumed')
    expect(resumed.some((s) => s.message?.params?.label === 'P1')).toBe(true)
  })

  it('preempted process re-enters queue with remaining width, not full burst', () => {
    const result = runSjfPreemptive(srtfProcesses)
    const built = buildSjfPreemptiveChartSteps(srtfProcesses, result)
    const preemptIndex = built.steps.findIndex((s) => s.message?.key === 'preempted')
    expect(preemptIndex).toBeGreaterThanOrEqual(0)
    const projected = projectSimulation(built.steps, preemptIndex + 1)
    const slot = projected.queue.find((s) => s.processId === 'P1')
    expect(slot).toBeDefined()
    // Width encodes remaining 7 (entered t=1, positionTime 1, endTime 8), not burst 8.
    expect(slot!.endTime - slot!.positionTime).toBe(7)
  })

  it('queue lane order after preemption reflects selection criteria', () => {
    const processes = [
      process('p1', 'P1', 0, 10, 5),
      process('p2', 'P2', 1, 2, 1),
      process('p3', 'P3', 1, 6, 3),
    ]
    const result = runPriorityPreemptive(processes)
    // t1: P2 (pri1) preempts P1. Queue order: P3 (pri3, rem6) ahead of P1 (pri5, rem9).
    const built = buildPriorityPreemptiveChartSteps(processes, result)
    const preemptIndex = built.steps.findIndex((s) => s.message?.key === 'preempted')
    expect(preemptIndex).toBeGreaterThanOrEqual(0)
    // P3 arrives at same instant t=1 but its arrival beat follows the preempt
    // beat; project after P3 arrival for the settled queue order.
    const arrivalIndex = built.steps.findIndex((s) => s.id === 'p3-arrival')
    expect(arrivalIndex).toBeGreaterThan(preemptIndex)
    const projected = projectSimulation(built.steps, arrivalIndex + 1)
    const laneOf = (pid: string) => projected.queue.find((s) => s.processId === pid)?.lane
    expect(laneOf('P3')).toBe(0)
    expect(laneOf('P1')).toBe(1)
  })

  it('SRTF queue order by remaining time after arrivals', () => {
    const processes = [
      process('p1', 'P1', 0, 10),
      process('p2', 'P2', 1, 3),
      process('p3', 'P3', 2, 8),
    ]
    const result = runSjfPreemptive(processes)
    const built = buildSjfPreemptiveChartSteps(processes, result)
    // P2 preempts P1 at t=1 and is running at t=2; queue holds P1 (rem9) and P3 (rem8).
    // SRTF lane order: P3 (shorter remaining) ahead of P1.
    const arrivalIndex = built.steps.findIndex((s) => s.id === 'p3-arrival')
    expect(arrivalIndex).toBeGreaterThanOrEqual(0)
    const projected = projectSimulation(built.steps, arrivalIndex + 1)
    const laneOf = (pid: string) => projected.queue.find((s) => s.processId === pid)?.lane
    expect(laneOf('P3')).toBe(0)
    expect(laneOf('P1')).toBe(1)
  })

  it('renders idle gaps as IDLE segments', () => {
    const processes = [process('p1', 'P1', 3, 2), process('p2', 'P2', 10, 4)]
    const built = buildSjfPreemptiveChartSteps(processes, runSjfPreemptive(processes))
    const projected = projectSimulation(built.steps)
    expect(projected.segments.map((s) => s.processId)).toEqual(['IDLE', 'P1', 'IDLE', 'P2'])
    expect(projected.queue).toEqual([])

    const builtP = buildPriorityPreemptiveChartSteps(processes, runPriorityPreemptive(processes))
    expect(projectSimulation(builtP.steps).segments.map((s) => s.processId)).toEqual([
      'IDLE',
      'P1',
      'IDLE',
      'P2',
    ])
  })

  it('multiple preemptions of same process produce distinct slice ids and project cleanly', () => {
    const processes = [
      process('p1', 'P1', 0, 10),
      process('p2', 'P2', 1, 2),
      process('p3', 'P3', 4, 1),
    ]
    const result = runSjfPreemptive(processes)
    const built = buildSjfPreemptiveChartSteps(processes, result)
    const projected = projectSimulation(built.steps)
    expect(projected.segments.map((s) => [s.processId, s.startTime, s.endTime])).toEqual(
      result.timeline.map((s) => [s.label, s.start, s.end]),
    )
    const ids = projected.segments.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.filter((id) => id.startsWith('p1-'))).toHaveLength(3)
    const preempted = built.steps.filter((s) => s.message?.key === 'preempted')
    expect(preempted.map((s) => s.message?.params?.label)).toEqual(['P1', 'P1'])
  })

  it('dispatch set-slots excludes processes arriving at same instant (no duplicate queue ids later)', () => {
    const processes = [
      process('p1', 'P1', 0, 5, 2),
      process('p2', 'P2', 1, 3, 1),
      process('p3', 'P3', 2, 8, 4),
      process('p4', 'P4', 4, 2, 3),
    ]
    const result = runPriorityPreemptive(processes)
    const built = buildPriorityPreemptiveChartSteps(processes, result)
    // P1 resumes at t=4 exactly when P4 arrives; dispatch beat (index 6)
    // must not already contain p4-segment, else P4 arrival beat drops a duplicate.
    const dispatchStep = built.steps[6]!
    const setSlots = dispatchStep.actions.find((a) => a.type === 'queue:set-slots')
    expect(setSlots?.type).toBe('queue:set-slots')
    if (!setSlots || setSlots.type !== 'queue:set-slots') throw new Error('expected set-slots')
    expect(setSlots.slots.map((slot) => slot.id)).toEqual(['p3-segment'])
    // No queue id is dropped twice across whole scenario.
    const drops: string[] = []
    for (const step of built.steps) {
      for (const action of step.actions) {
        if (action.type === 'queue:drop-segment') drops.push(action.segment.id)
      }
    }
    expect(new Set(drops).size).toBe(drops.length)
    for (let count = 0; count <= built.steps.length; count++) {
      expect(() => projectSimulation(built.steps, count)).not.toThrow()
    }
    const projected = projectSimulation(built.steps)
    expect(projected.queue).toEqual([])
    expect(projected.segments.map((s) => [s.processId, s.startTime, s.endTime])).toEqual(
      result.timeline.map((s) => [s.label, s.start, s.end]),
    )
  })

  it('step ids are unique', () => {
    const built = buildSjfPreemptiveChartSteps(srtfProcesses, runSjfPreemptive(srtfProcesses))
    const ids = built.steps.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
