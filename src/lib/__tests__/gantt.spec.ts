import { describe, expect, it } from 'vitest'
import {
  appendSegment,
  createLayout,
  insertSegment,
  queueHeight,
  queueLane,
  queueLeft,
  queueWidth,
  splitSegment,
  validateQueueId,
  validateQueueTime,
  validateSegments,
} from '../gantt'
import type { GanttSegment, QueueSlot } from '@/types/gantt'

const original: GanttSegment[] = [
  { id: 'a', processId: 'P1', startTime: 0, endTime: 2 },
  { id: 'b', processId: 'P2', startTime: 2, endTime: 4 },
]

describe('Gantt intervals', () => {
  it('sorts without mutating input and rejects overlap or invalid duration', () => {
    const unordered = [original[1]!, original[0]!]
    expect(validateSegments(unordered).map((item) => item.id)).toEqual(['a', 'b'])
    expect(unordered[0]!.id).toBe('b')
    expect(() => validateSegments([{ ...original[0]!, endTime: 0 }])).toThrow('positive duration')
    expect(() =>
      validateSegments([{ ...original[0]! }, { ...original[1]!, startTime: 1 }]),
    ).toThrow('overlaps')
    expect(() =>
      appendSegment(original, { id: 'c', processId: 'P3', startTime: 3, endTime: 5 }),
    ).toThrow('timeline end')
  })

  it('splits a decimal interval with stable left identity and unchanged end time', () => {
    const result = splitSegment(original, 'a', 0.5)
    expect(result.map(({ id, startTime, endTime }) => [id, startTime, endTime])).toEqual([
      ['a', 0, 0.5],
      ['a:split:1', 0.5, 2],
      ['b', 2, 4],
    ])
    expect(result[1]!.processId).toBe('P1')
    expect(original[0]!.endTime).toBe(2)
    expect(() => splitSegment(original, 'a', 2)).toThrow('strictly inside')
  })

  it('ripples an insertion at a boundary without losing any intervals', () => {
    const result = insertSegment(original, {
      id: 'new',
      processId: 'IDLE',
      startTime: 2,
      endTime: 2.5,
    })
    expect(result.map(({ id, startTime, endTime }) => [id, startTime, endTime])).toEqual([
      ['a', 0, 2],
      ['new', 2, 2.5],
      ['b', 2.5, 4.5],
    ])
    expect(() =>
      insertSegment(original, { id: 'new', processId: 'P3', startTime: 1, endTime: 2 }),
    ).toThrow('boundary or gap')
  })

  it('calculates queue geometry on the shared axis and reuses vacant lanes', () => {
    const slot: QueueSlot = {
      id: 'waiting',
      processId: 'P1',
      arrivalTime: 2,
      endTime: 4,
      positionTime: 3,
      lane: 0,
    }
    expect(queueHeight([])).toBe(60)
    expect(queueHeight([slot])).toBe(128)
    expect(queueLeft(slot)).toBe(158)
    // Width spans positionTime..endTime at fixed scale (1 unit), not through the
    // main-timeline axis, so it stays stable while segments are appended.
    expect(queueWidth(slot)).toBe(44)
    expect(queueLane([slot], 4)).toBe(1)
    expect(queueLane([slot], 6)).toBe(0)
    const axis = (time: number) => time * 10
    expect(queueLeft(slot, axis)).toBe(62)
    expect(queueWidth(slot, axis)).toBe(44)
    expect(queueLane([slot], 5, axis)).toBe(1)
    expect(queueLane([slot], 8, axis)).toBe(0)
  })

  it('queue width is stable regardless of main-timeline layout state', () => {
    const slot: QueueSlot = {
      id: 'preempted',
      processId: 'P1',
      arrivalTime: 0,
      endTime: 5,
      positionTime: 1,
      lane: 0,
    }
    // Remaining = endTime - positionTime = 4 units, independent of arrivalTime.
    expect(queueWidth(slot)).toBe(4 * 42)
    const withoutPending = createLayout([{ id: 'a', processId: 'P1', startTime: 0, endTime: 1 }])
    const withPending = createLayout(
      [{ id: 'a', processId: 'P1', startTime: 0, endTime: 1 }],
      [],
      [{ id: 'b', processId: 'P2', startTime: 1, endTime: 1 }],
    )
    expect(queueWidth(slot, withoutPending.at)).toBe(queueWidth(slot, withPending.at))
    expect(queueWidth(slot, withPending.at)).toBe(4 * 42)
  })

  it('rejects invalid queue IDs and times', () => {
    expect(() => validateQueueId('  ')).toThrow('nonempty')
    expect(() => validateQueueTime(-1)).toThrow('nonnegative')
    expect(() => validateQueueTime(Infinity)).toThrow('finite')
    expect(() => validateQueueTime(Number.MAX_VALUE)).toThrow('renderable')
  })

  it('uses a minimum width and interpolates markers inside compressed intervals', () => {
    const segments = validateSegments([
      { id: 'short', processId: 'P1', startTime: 0, endTime: 0.25 },
      { id: 'long', processId: 'P2', startTime: 0.25, endTime: 2.25 },
    ])
    const layout = createLayout(segments)
    expect(layout.positions.get('short')?.width).toBe(44)
    expect(layout.positions.get('long')?.width).toBe(84)
    expect(layout.at(0.125)).toBe(22)
    expect(layout.at(0.25)).toBe(44)
    expect(layout.at(2.25)).toBe(128)
  })
})
