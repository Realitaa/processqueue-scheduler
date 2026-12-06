import { describe, expect, it } from 'vitest'
import { projectSimulation } from '../simulation-projection'
import type { ChartSimulationStep } from '@/types/simulation'

const steps: ChartSimulationStep[] = [
  {
    id: 'p1-arrives',
    actions: [
      {
        type: 'gantt:drop-segment',
        segment: { id: 'p1', processId: 'P1', startTime: 0, endTime: 0 },
      },
    ],
  },
  { id: 'p1-runs', actions: [{ type: 'gantt:expand-segment', id: 'p1', targetEndTime: 5 }] },
  {
    id: 'p2-arrives',
    actions: [
      {
        type: 'queue:drop-segment',
        segment: { id: 'p2', processId: 'P2', startTime: 2, endTime: 2 },
      },
    ],
  },
  { id: 'p2-expands', actions: [{ type: 'queue:expand-segment', id: 'p2', targetEndTime: 4 }] },
  {
    id: 'p3-arrives',
    actions: [
      {
        type: 'queue:drop-segment',
        segment: { id: 'p3', processId: 'P3', startTime: 3, endTime: 3 },
      },
    ],
  },
  { id: 'p3-expands', actions: [{ type: 'queue:expand-segment', id: 'p3', targetEndTime: 5 }] },
]

describe('simulation projection', () => {
  it('distinguishes completed main intervals from stacked overlapping queue arrivals', () => {
    expect(projectSimulation(steps, 1).segments).toEqual([])
    const result = projectSimulation(steps)
    expect(result.segments.map(({ id, startTime, endTime }) => [id, startTime, endTime])).toEqual([
      ['p1', 0, 5],
    ])
    expect(result.queue.map(({ id, arrivalTime, lane }) => [id, arrivalTime, lane])).toEqual([
      ['p2', 2, 0],
      ['p3', 3, 1],
    ])
    expect(result.queue[0]?.endTime).toBe(4)
    expect(result.queue[1]?.endTime).toBe(5)
    expect(result.queue[1]?.positionTime).toBe(3)
  })

  it('reconstructs split, ripple insertion and lowering without changing original burst time', () => {
    const result = projectSimulation([
      ...steps,
      { id: 'shift', actions: [{ type: 'queue:shift-segment', id: 'p2', targetTime: 5 }] },
      { id: 'split', actions: [{ type: 'gantt:split-segment', segmentId: 'p1', time: 2 }] },
      {
        id: 'move',
        actions: [
          {
            type: 'gantt:promote-from-queue',
            segment: { id: 'p2', processId: 'P2', startTime: 2, endTime: 4 },
          },
        ],
      },
      { id: 'lower', actions: [{ type: 'queue:lower-segment', id: 'p3' }] },
    ])
    expect(result.segments.map(({ id, startTime, endTime }) => [id, startTime, endTime])).toEqual([
      ['p1', 0, 2],
      ['p2', 2, 4],
      ['p1:split:1', 4, 7],
    ])
    expect(result.queue).toMatchObject([{ id: 'p3', lane: 0, arrivalTime: 3, endTime: 5 }])
    expect(result.queue[0]?.positionTime).toBe(3)
  })
})
