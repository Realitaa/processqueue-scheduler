import {
  appendSegment,
  createLayout,
  insertSegment,
  queueLane,
  splitSegment,
  validateSegments,
} from './gantt'
import type { GanttSegment, QueueSlot } from '@/types/gantt'
import type { ChartSimulationStep } from '@/types/simulation'

// Project actions into a deterministic view for playground controls; renderers remain the
// source of their own visual state, and this projection never reads from the DOM.
export function projectSimulation(steps: ChartSimulationStep[], count = steps.length) {
  let segments: GanttSegment[] = []
  const pending = new Map<string, GanttSegment>()
  let queue: QueueSlot[] = []
  for (const step of steps.slice(0, count)) {
    for (const action of step.actions) {
      switch (action.type) {
        case 'gantt:drop-segment':
          pending.set(action.segment.id, { ...action.segment })
          break
        case 'gantt:expand-segment': {
          const segment = pending.get(action.id)
          if (!segment) break
          segments = appendSegment(segments, { ...segment, endTime: action.targetEndTime })
          pending.delete(action.id)
          break
        }
        case 'gantt:set-segments':
          segments = validateSegments(action.segments)
          pending.clear()
          break
        case 'gantt:split-segment':
          segments = splitSegment(segments, action.segmentId, action.time)
          break
        case 'gantt:insert-segment':
          segments = insertSegment(segments, action.segment)
          break
        case 'gantt:promote-from-queue': {
          const lastEnd = segments[segments.length - 1]?.endTime ?? -Infinity
          segments =
            action.segment.startTime >= lastEnd
              ? appendSegment(segments, action.segment)
              : insertSegment(segments, action.segment)
          queue = queue.filter((slot) => slot.id !== action.segment.id)
          break
        }
        case 'queue:drop-segment': {
          const segment = action.segment
          queue = [
            ...queue,
            {
              id: segment.id,
              processId: segment.processId,
              arrivalTime: segment.startTime,
              endTime: segment.endTime,
              positionTime: segment.startTime,
              lane: queueLane(
                queue,
                segment.startTime,
                createLayout(segments, [], [...pending.values()]).at,
              ),
            },
          ]
          break
        }
        case 'queue:set-slots':
          // Verbatim replacement, mirroring transitionToState execution:
          // lane order is caller-defined, never re-derived here.
          queue = action.slots.map((slot) => ({ ...slot }))
          break
        case 'queue:expand-segment':
          queue = queue.map((slot) =>
            slot.id === action.id ? { ...slot, endTime: action.targetEndTime } : slot,
          )
          break
        case 'queue:shift-segment':
          queue = queue.map((slot) =>
            slot.id === action.id ? { ...slot, positionTime: action.targetTime } : slot,
          )
          break
        case 'queue:lower-segment':
          queue = queue.map((slot) =>
            slot.id === action.id ? { ...slot, lane: slot.lane - 1 } : slot,
          )
          break
        case 'queue:remove-segment':
          queue = queue.filter((slot) => slot.id !== action.id)
          break
      }
    }
  }
  return { segments, pending, queue }
}
