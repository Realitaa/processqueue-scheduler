import type { GanttMarker, GanttSegment, QueueSlot } from './gantt'

export type CustomSimulationAction = { type: `custom:${string}`; payload?: unknown }

export type SimulationAction =
  | { type: 'gantt:drop-segment'; segment: GanttSegment }
  | { type: 'gantt:expand-segment'; id: string; targetEndTime: number }
  | { type: 'gantt:split-segment'; segmentId: string; time: number }
  | { type: 'gantt:insert-segment'; segment: GanttSegment }
  | { type: 'gantt:promote-from-queue'; segment: GanttSegment }
  | { type: 'gantt:set-segments'; segments: GanttSegment[] }
  | { type: 'gantt:add-marker'; marker: GanttMarker }
  | { type: 'gantt:remove-marker'; markerId: string }
  | { type: 'gantt:highlight'; segmentId: string }
  | { type: 'gantt:clear-highlight' }
  | { type: 'queue:drop-segment'; segment: GanttSegment }
  | {
      /**
       * Replace the whole Ready Queue with caller-defined slots.
       * `lane` order is explicit (0 = lowest/front lane); ids, times and
       * lanes are taken verbatim. Execution reuses `transitionToState`,
       * so reversal and instant rebuild need no queue-specific logic.
       */
      type: 'queue:set-slots'
      slots: QueueSlot[]
    }
  | { type: 'queue:expand-segment'; id: string; targetEndTime: number }
  | { type: 'queue:shift-segment'; id: string; targetTime: number }
  | { type: 'queue:lower-segment'; id: string }
  | { type: 'queue:remove-segment'; id: string }
  | { type: 'text:update'; title?: string; content: string }
  | { type: 'delay'; duration: number }
  | CustomSimulationAction

export interface ScenarioMessage {
  /** i18n key under `playground.scenario.*`. */
  key:
    | 'arrival'
    | 'arrivalQueued'
    | 'dispatch'
    | 'dispatchShortest'
    | 'dispatchPriority'
    | 'dispatchHighestRatio'
    | 'dispatchResumed'
    | 'dispatchPriorityResumed'
    | 'dispatchRoundRobin'
    | 'quantumExpired'
    | 'preempted'
    | 'burst'
    | 'idle'
    | 'completed'
  params?: Record<string, string | number>
}

export interface ChartSimulationStep {
  id: string
  title?: string
  description?: string
  message?: ScenarioMessage
  actions: SimulationAction[]
}

export type SimulationHandler = (action: CustomSimulationAction) => void | Promise<void>
