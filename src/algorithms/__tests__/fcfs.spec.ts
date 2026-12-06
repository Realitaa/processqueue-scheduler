import { describe, expect, it } from 'vitest'
import { runFcfs } from '../fcfs'
import type { ProcessRow } from '../../types/scheduler'

function process(id: string, label: string, arrivalTime: number, burstTime: number): ProcessRow {
  return { id, label, arrivalTime, burstTime, priority: 1 }
}

describe('runFcfs', () => {
  it('orders by arrival then input order and computes metrics', () => {
    const result = runFcfs([
      process('p1', 'P1', 0, 5),
      process('p2', 'P2', 1, 3),
      process('p3', 'P3', 2, 8),
      process('p4', 'P4', 4, 2),
    ])

    expect(result.timeline).toEqual([
      { id: 's1', label: 'P1', start: 0, end: 5 },
      { id: 's2', label: 'P2', start: 5, end: 8 },
      { id: 's3', label: 'P3', start: 8, end: 16 },
      { id: 's4', label: 'P4', start: 16, end: 18 },
    ])
    expect(result.makespan).toBe(18)
    expect(result.results).toEqual([
      expect.objectContaining({
        label: 'P1',
        completionTime: 5,
        turnaroundTime: 5,
        waitingTime: 0,
        responseTime: 0,
      }),
      expect.objectContaining({
        label: 'P2',
        completionTime: 8,
        turnaroundTime: 7,
        waitingTime: 4,
        responseTime: 4,
      }),
      expect.objectContaining({
        label: 'P3',
        completionTime: 16,
        turnaroundTime: 14,
        waitingTime: 6,
        responseTime: 6,
      }),
      expect.objectContaining({
        label: 'P4',
        completionTime: 18,
        turnaroundTime: 14,
        waitingTime: 12,
        responseTime: 12,
      }),
    ])
    expect(result.averages).toEqual({
      turnaroundTime: 10,
      waitingTime: 5.5,
      responseTime: 5.5,
    })
  })

  it('inserts IDLE gap before first arrival and between gaps', () => {
    const result = runFcfs([process('p1', 'P1', 3, 2), process('p2', 'P2', 10, 4)])

    expect(result.timeline).toEqual([
      { id: 's1', label: 'IDLE', start: 0, end: 3 },
      { id: 's2', label: 'P1', start: 3, end: 5 },
      { id: 's3', label: 'IDLE', start: 5, end: 10 },
      { id: 's4', label: 'P2', start: 10, end: 14 },
    ])
    expect(result.steps[0]).toEqual(
      expect.objectContaining({ time: 0, runningLabel: null, cpuState: 'idle' }),
    )
    expect(result.steps[result.steps.length - 1]).toEqual(
      expect.objectContaining({ time: 14, runningLabel: null }),
    )
  })

  it('breaks arrival ties by input order', () => {
    const result = runFcfs([process('p2', 'P2', 0, 2), process('p1', 'P1', 0, 3)])

    expect(result.timeline.map((segment) => segment.label)).toEqual(['P2', 'P1'])
    expect(result.results.map((item) => item.label)).toEqual(['P2', 'P1'])
  })

  it('reports ready queue at dispatch', () => {
    const result = runFcfs([
      process('p1', 'P1', 0, 5),
      process('p2', 'P2', 1, 3),
      process('p3', 'P3', 2, 8),
    ])

    const dispatchSteps = result.steps.filter((step) => step.runningLabel !== null)
    expect(dispatchSteps[0]!.readyQueue).toEqual([])
    expect(dispatchSteps[1]!.readyQueue).toEqual(['P3'])
    expect(dispatchSteps[2]!.readyQueue).toEqual([])
  })

  it('handles empty input', () => {
    const result = runFcfs([])
    expect(result.timeline).toEqual([])
    expect(result.results).toEqual([])
    expect(result.steps).toEqual([])
    expect(result.makespan).toBe(0)
    expect(result.averages).toEqual({ turnaroundTime: 0, waitingTime: 0, responseTime: 0 })
  })
})
