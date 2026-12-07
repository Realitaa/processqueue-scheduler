export interface GanttSegment {
  id: string
  processId: string
  startTime: number
  endTime: number
}

export interface GanttMarker {
  id: string
  time: number
  type: string
  label?: string
  processId?: string
}

export interface QueueSlot {
  id: string
  processId: GanttSegment['processId']
  arrivalTime: number
  endTime: number
  positionTime: number
  lane: number
}

export type GanttCommand =
  | { type: 'set'; segments: GanttSegment[] }
  | { type: 'append'; segment: GanttSegment }
  | { type: 'drop'; segment: GanttSegment }
  | { type: 'expand'; segmentId: string; targetEndTime: number }
  | { type: 'split'; segmentId: string; time: number }
  | { type: 'insert'; segment: GanttSegment }
  | { type: 'marker:add'; marker: GanttMarker }
  | { type: 'marker:remove'; markerId: string }
  | { type: 'highlight'; segmentId: string }
  | { type: 'highlight:clear' }

export interface GanttChartState {
  segments: GanttSegment[]
  pending: GanttSegment[]
  markers: GanttMarker[]
  highlightedId: string | null
  queue: QueueSlot[]
}

export interface GanttChartExpose {
  captureState(): GanttChartState
  restoreState(state: GanttChartState): Promise<void>
  transitionToState(state: GanttChartState): Promise<void>
  setSegments(segments: GanttSegment[]): Promise<void>
  dropSegment(segment: GanttSegment): Promise<void>
  expandSegment(segmentId: string, targetEndTime: number): Promise<void>
  appendSegment(segment: GanttSegment): Promise<void>
  splitSegment(segmentId: string, time: number): Promise<void>
  insertSegment(segment: GanttSegment): Promise<void>
  addMarker(marker: GanttMarker): Promise<void>
  removeMarker(markerId: string): Promise<void>
  highlightSegment(segmentId: string): Promise<void>
  clearHighlight(): Promise<void>
  dropQueuedSegment(segment: GanttSegment): Promise<void>
  expandQueuedSegment(id: string, targetEndTime: number): Promise<void>
  shiftQueuedSegment(id: string, targetTime: number): Promise<void>
  lowerQueuedSegment(id: string): Promise<void>
  removeQueuedSegment(id: string): Promise<void>
  promoteFromQueue(segment: GanttSegment): Promise<void>
  demoteToQueue(segmentId: string, state: GanttChartState): Promise<void>
  reset(): Promise<void>
  /**
   * Toggle zero-duration chart updates. While instant, every queued action
   * applies its final state without tweening, so seeks/rebuilds land
   * immediately instead of replaying each animation.
   */
  setInstant(instant: boolean): void
  pauseAnimations(): void
  resumeAnimations(): void
}

export interface SegmentLayout {
  left: number
  width: number
}
export type TimeToX = (time: number) => number
