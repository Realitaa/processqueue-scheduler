import type { GanttMarker, GanttSegment, QueueSlot, SegmentLayout, TimeToX } from '@/types/gantt'

export const PIXELS_PER_UNIT = 42
export const MIN_SEGMENT_WIDTH = 44
export const QUEUE_LANE_PITCH = 68

export function queueWidth(slot: QueueSlot, timeToX?: TimeToX): number {
  const duration = slot.endTime - slot.arrivalTime
  return Math.max(
    MIN_SEGMENT_WIDTH,
    timeToX
      ? timeToX(slot.positionTime + duration) - timeToX(slot.positionTime)
      : duration * PIXELS_PER_UNIT,
  )
}

export function queueLeft(slot: QueueSlot, timeToX?: TimeToX): number {
  return 32 + (timeToX ? timeToX(slot.positionTime) : slot.positionTime * PIXELS_PER_UNIT)
}

export function validateQueueTime(time: number): void {
  if (!Number.isFinite(time) || time < 0 || !Number.isFinite(time * PIXELS_PER_UNIT + 32)) {
    throw new Error('Queue time must be finite, nonnegative, and renderable.')
  }
}

export function validateQueueId(id: string): void {
  if (typeof id !== 'string' || !id.trim())
    throw new Error('Queue segment ID must be a nonempty string.')
}

export function queueLane(slots: QueueSlot[], positionTime: number, timeToX?: TimeToX): number {
  const left = 32 + (timeToX ? timeToX(positionTime) : positionTime * PIXELS_PER_UNIT)
  const right = left + MIN_SEGMENT_WIDTH
  let lane = 0
  while (
    slots.some(
      (slot) =>
        slot.lane === lane &&
        left < queueLeft(slot, timeToX) + queueWidth(slot, timeToX) &&
        queueLeft(slot, timeToX) < right,
    )
  )
    lane++
  return lane
}

export function queueHeight(slots: QueueSlot[]): number {
  return 60 + (Math.max(-1, ...slots.map((slot) => slot.lane)) + 1) * QUEUE_LANE_PITCH
}

export function validateSegments(input: GanttSegment[]): GanttSegment[] {
  const segments = input
    .map((segment) => ({ ...segment }))
    .sort((a, b) => a.startTime - b.startTime)
  const ids = new Set<string>()
  for (const [index, segment] of segments.entries()) {
    if (!segment.id || ids.has(segment.id))
      throw new Error('Segment IDs must be nonempty and unique.')
    ids.add(segment.id)
    if (
      !Number.isFinite(segment.startTime) ||
      !Number.isFinite(segment.endTime) ||
      segment.endTime <= segment.startTime
    ) {
      throw new Error(`Segment ${segment.id} must have a finite, positive duration.`)
    }
    if (!segment.processId.trim()) {
      throw new Error(`Segment ${segment.id} needs a process ID.`)
    }
    if (index && segments[index - 1]!.endTime > segment.startTime) {
      throw new Error(`Segment ${segment.id} overlaps the previous interval.`)
    }
  }
  return segments
}

export function validateMarker(marker: GanttMarker): GanttMarker {
  if (!marker.id || !marker.type || !Number.isFinite(marker.time))
    throw new Error('Marker needs an ID, type, and finite time.')
  return { ...marker }
}

export function appendSegment(segments: GanttSegment[], segment: GanttSegment): GanttSegment[] {
  const end = segments[segments.length - 1]?.endTime
  if (end !== undefined && segment.startTime < end)
    throw new Error('Append must start at or after the current timeline end.')
  return validateSegments([...segments, segment])
}

export function splitSegment(segments: GanttSegment[], id: string, time: number): GanttSegment[] {
  const target = segments.find((segment) => segment.id === id)
  if (!target || !Number.isFinite(time) || time <= target.startTime || time >= target.endTime) {
    throw new Error('Choose a time strictly inside an existing segment.')
  }
  let suffix = 1
  while (segments.some((segment) => segment.id === `${id}:split:${suffix}`)) suffix++
  return validateSegments(
    segments.flatMap((segment) =>
      segment.id === id
        ? [
            { ...segment, endTime: time },
            { ...segment, id: `${id}:split:${suffix}`, startTime: time },
          ]
        : [segment],
    ),
  )
}

// Insertion is a ripple edit: it cannot cut an existing interval. Everything starting
// at or after the insertion point moves by the new segment's duration.
export function insertSegment(segments: GanttSegment[], segment: GanttSegment): GanttSegment[] {
  if (
    segments.some(
      (current) => current.startTime < segment.startTime && current.endTime > segment.startTime,
    )
  ) {
    throw new Error('Insert at a boundary or gap, not inside an existing interval.')
  }
  const duration = segment.endTime - segment.startTime
  return validateSegments([
    ...segments.map((current) =>
      current.startTime >= segment.startTime
        ? {
            ...current,
            startTime: current.startTime + duration,
            endTime: current.endTime + duration,
          }
        : current,
    ),
    segment,
  ])
}

export function createLayout(
  segments: GanttSegment[],
  markers: GanttMarker[] = [],
  pending: GanttSegment[] = [],
) {
  const visual = [...segments, ...pending].sort((a, b) => a.startTime - b.startTime)
  const origin = Math.min(
    0,
    ...visual.map((segment) => segment.startTime),
    ...markers.map((marker) => marker.time),
  )
  const positions = new Map<string, SegmentLayout>()
  let cursor = 0
  let previousEnd = origin
  for (const segment of visual) {
    cursor += (segment.startTime - previousEnd) * PIXELS_PER_UNIT
    const width = Math.max(
      MIN_SEGMENT_WIDTH,
      (segment.endTime - segment.startTime) * PIXELS_PER_UNIT,
    )
    positions.set(segment.id, { left: cursor, width })
    cursor += width
    previousEnd = segment.endTime
  }
  function at(time: number): number {
    let priorTime = origin
    let priorX = 0
    for (const segment of visual) {
      const position = positions.get(segment.id)!
      if (time < segment.startTime) return priorX + (time - priorTime) * PIXELS_PER_UNIT
      if (time <= segment.endTime)
        return segment.startTime === segment.endTime
          ? position.left
          : position.left +
              ((time - segment.startTime) / (segment.endTime - segment.startTime)) * position.width
      priorTime = segment.endTime
      priorX = position.left + position.width
    }
    return priorX + (time - priorTime) * PIXELS_PER_UNIT
  }
  const width = Math.max(cursor, ...markers.map((marker) => at(marker.time)))
  return { positions, at, width, origin }
}

export const PROCESS_COLORS = [
  '#60A5FA',
  '#34D399',
  '#FBBF24',
  '#A78BFA',
  '#FB7185',
  '#22D3EE',
  '#FB923C',
  '#818CF8',
  '#A3E635',
  '#E879F9',
] as const

function processColorIndex(processId: string): number {
  const match = /^(\d+)$/.exec(processId.trim()) ?? /^P(\d+)$/i.exec(processId.trim())
  if (match) {
    const number = Number.parseInt(match[1]!, 10)
    if (number >= 1) return (number - 1) % PROCESS_COLORS.length
  }
  let hash = 0
  for (let index = 0; index < processId.length; index++) {
    hash = (hash * 31 + processId.charCodeAt(index)) >>> 0
  }
  return hash % PROCESS_COLORS.length
}

export function segmentColor(processId: GanttSegment['processId']): string {
  if (processId === 'IDLE') return 'var(--muted-foreground)'
  return PROCESS_COLORS[processColorIndex(processId)]!
}

export function segmentTextColor(processId: GanttSegment['processId']): string {
  if (processId === 'IDLE') return 'var(--muted)'
  const hex = segmentColor(processId)
  const r = Number.parseInt(hex.slice(1, 3), 16) / 255
  const g = Number.parseInt(hex.slice(3, 5), 16) / 255
  const b = Number.parseInt(hex.slice(5, 7), 16) / 255
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return luminance > 0.55 ? '#1f2937' : '#ffffff'
}

export function segmentLabel(processId: GanttSegment['processId']): string {
  return processId === 'IDLE' ? 'IDLE' : processId
}

export function formatTime(time: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 }).format(time)
}
