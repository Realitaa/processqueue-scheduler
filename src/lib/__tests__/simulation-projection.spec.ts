import { describe, expect, it } from 'vitest'
import { projectSimulation } from '../simulation-projection'
import type { QueueSlot } from '@/types/gantt'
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

  it('applies queue:set-slots verbatim with explicit multi-lane ordering', () => {
    const ordered: QueueSlot[] = [
      { id: 'p3', processId: 'P3', arrivalTime: 3, endTime: 5, positionTime: 3, lane: 0 },
      { id: 'p2', processId: 'P2', arrivalTime: 2, endTime: 4, positionTime: 2, lane: 1 },
      { id: 'p4', processId: 'P4', arrivalTime: 4, endTime: 6, positionTime: 4, lane: 0 },
    ]
    const result = projectSimulation([
      ...steps,
      { id: 'reorder', actions: [{ type: 'queue:set-slots', slots: ordered }] },
    ])
    // Lane 0 holds p3 (front) and later-arriving p4; p2 pushed to lane 1
    // despite earlier arrival — caller order wins, never re-derived.
    expect(result.queue).toEqual(ordered)
    expect(result.queue.map(({ id, lane }) => [id, lane])).toEqual([
      ['p3', 0],
      ['p2', 1],
      ['p4', 0],
    ])
    // Main timeline untouched by queue replacement.
    expect(result.segments.map(({ id }) => id)).toEqual(['p1'])
    // Mutating the projected copy must not leak into the action payload.
    result.queue[0]!.lane = 99
    expect(ordered[0]!.lane).toBe(0)
  })

  it('clears the projected queue when set-slots receives an empty list', () => {
    const result = projectSimulation([
      ...steps,
      { id: 'clear', actions: [{ type: 'queue:set-slots', slots: [] }] },
    ])
    expect(result.queue).toEqual([])
  })
})
