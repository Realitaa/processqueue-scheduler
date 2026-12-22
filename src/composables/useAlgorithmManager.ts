import { onScopeDispose, ref } from 'vue'
import type { GanttChartExpose, GanttChartState } from '@/types/gantt'
import type {
  CustomSimulationAction,
  SimulationAction,
  SimulationHandler,
  ChartSimulationStep,
  ScenarioMessage,
} from '@/types/simulation'

export type AlgorithmStatus = 'idle' | 'playing' | 'paused' | 'busy'

type SimulationSnapshot = {
  chart: GanttChartState
  title: string
  description: string
  message: ScenarioMessage | null
}

function copyStep(step: ChartSimulationStep): ChartSimulationStep {
  return {
    ...step,
    message: step.message
      ? { ...step.message, params: step.message.params ? { ...step.message.params } : undefined }
      : undefined,
    actions: step.actions.map((action) => {
      switch (action.type) {
        case 'gantt:drop-segment':
        case 'gantt:insert-segment':
        case 'gantt:promote-from-queue':
        case 'queue:drop-segment':
          return { ...action, segment: { ...action.segment } }
        case 'queue:set-slots':
          return { ...action, slots: action.slots.map((slot) => ({ ...slot })) }
        case 'gantt:set-segments':
          return { ...action, segments: action.segments.map((segment) => ({ ...segment })) }
        case 'gantt:add-marker':
          return { ...action, marker: { ...action.marker } }
        default:
          return { ...action }
      }
    }),
  }
}

export function useAlgorithmManager(chart: () => GanttChartExpose | null) {
  const steps = ref<ChartSimulationStep[]>([])
  const stepIndex = ref(0)
  const title = ref('')
  const description = ref('')
  const message = ref<ScenarioMessage | null>(null)
  const status = ref<AlgorithmStatus>('idle')
  const handlers = new Map<`custom:${string}`, SimulationHandler>()
  const snapshots = new Map<number, SimulationSnapshot>()
  const actionSnapshots = new Map<number, SimulationSnapshot[]>()
  let generation = 0
  let disposed = false
  let active: Promise<void> = Promise.resolve()
  let playback: Promise<void> | null = null
  let playbackToken = -1
  let delayControl: { pause(): void; resume(): void; cancel(): void } | null = null
  const pauseWaiters = new Set<() => void>()

  function current(token: number): boolean {
    return !disposed && token === generation
  }

  function wake() {
    for (const resolve of pauseWaiters) resolve()
    pauseWaiters.clear()
  }

  async function waitWhilePaused(token: number) {
    while (current(token) && status.value === 'paused') {
      await new Promise<void>((resolve) => pauseWaiters.add(resolve))
    }
  }

  function interrupt() {
    generation++
    delayControl?.cancel()
    wake()
    playback = null
    return generation
  }

  function wait(duration: number, token: number): Promise<void> {
    if (!Number.isFinite(duration) || duration < 0)
      return Promise.reject(new Error('Delay duration must be finite and non-negative.'))
    if (duration === 0 || !current(token)) return Promise.resolve()
    return new Promise<void>((resolve) => {
      let remaining = duration
      let started = 0
      let timer: ReturnType<typeof setTimeout> | undefined
      const finish = () => {
        if (timer !== undefined) clearTimeout(timer)
        if (delayControl === control) delayControl = null
        resolve()
      }
      const control = {
        pause() {
          if (timer === undefined) return
          clearTimeout(timer)
          timer = undefined
          remaining = Math.max(0, remaining - (Date.now() - started))
        },
        resume() {
          if (timer !== undefined) return
          started = Date.now()
          timer = setTimeout(finish, remaining)
        },
        cancel: finish,
      }
      delayControl = control
      if (status.value !== 'paused') control.resume()
    })
  }

  async function execute(action: SimulationAction, token: number, skipDelay: boolean) {
    if (action.type === 'delay') {
      if (!skipDelay) await wait(action.duration, token)
      return
    }
    if (action.type === 'text:update') {
      if (action.title !== undefined) title.value = action.title
      description.value = action.content
      return
    }

    if (action.type.startsWith('custom:')) {
      const handler = handlers.get(action.type as CustomSimulationAction['type'])
      if (!handler) throw new Error(`No handler registered for ${action.type}.`)
      await handler(action as CustomSimulationAction)
      return
    }
    const target = chart()
    if (!target) throw new Error('Gantt chart is not available.')
    switch (action.type) {
      case 'gantt:drop-segment':
        await target.dropSegment(action.segment)
        break
      case 'gantt:expand-segment':
        await target.expandSegment(action.id, action.targetEndTime)
        break
      case 'gantt:split-segment':
        await target.splitSegment(action.segmentId, action.time)
        break
      case 'gantt:insert-segment':
        await target.insertSegment(action.segment)
        break
      case 'gantt:promote-from-queue':
        await target.promoteFromQueue(action.segment)
        break
      case 'gantt:set-segments':
        await target.setSegments(action.segments)
        break
      case 'gantt:add-marker':
        await target.addMarker(action.marker)
        break
      case 'gantt:remove-marker':
        await target.removeMarker(action.markerId)
        break
      case 'gantt:highlight':
        await target.highlightSegment(action.segmentId)
        break
      case 'gantt:clear-highlight':
        await target.clearHighlight()
        break
      case 'queue:drop-segment':
        await target.dropQueuedSegment(action.segment)
        break
      case 'queue:set-slots':
        await target.transitionToState({
          ...target.captureState(),
          queue: action.slots.map((slot) => ({ ...slot })),
        })
        break
      case 'queue:expand-segment':
        await target.expandQueuedSegment(action.id, action.targetEndTime)
        break
      case 'queue:shift-segment':
        await target.shiftQueuedSegment(action.id, action.targetTime)
        break
      case 'queue:lower-segment':
        await target.lowerQueuedSegment(action.id)
        break
      case 'queue:remove-segment':
        await target.removeQueuedSegment(action.id)
        break
    }
  }

  function currentSnapshot(): SimulationSnapshot | null {
    const target = chart()
    return target
      ? {
          chart: target.captureState(),
          title: title.value,
          description: description.value,
          message: message.value
            ? {
                ...message.value,
                params: message.value.params ? { ...message.value.params } : undefined,
              }
            : null,
        }
      : null
  }

  function capture(index: number) {
    const state = currentSnapshot()
    if (state) snapshots.set(index, state)
  }

  async function restore(snapshot: SimulationSnapshot) {
    await chart()?.restoreState(snapshot.chart)
  }

  async function runStep(step: ChartSimulationStep, token: number, skipDelay: boolean) {
    if (!current(token)) return
    const frames: SimulationSnapshot[] = []
    const initial = snapshots.get(stepIndex.value) ?? currentSnapshot()
    if (initial) frames.push(initial)
    title.value = step.title ?? ''
    description.value = step.description ?? ''
    message.value = step.message ?? null
    for (const action of step.actions) {
      if (!current(token)) return
      if (!skipDelay) await waitWhilePaused(token)
      if (!current(token)) return
      await execute(action, token, skipDelay)
      if (current(token)) {
        const state = currentSnapshot()
        if (state) frames.push(state)
      }
    }
    if (!skipDelay) await waitWhilePaused(token)
    if (current(token)) {
      capture(stepIndex.value + 1)
      actionSnapshots.set(stepIndex.value + 1, frames)
      stepIndex.value++
    }
  }

  async function replace(index: number) {
    const token = interrupt()
    status.value = 'busy'
    stepIndex.value = 0
    snapshots.clear()
    actionSnapshots.clear()
    title.value = ''
    description.value = ''
    message.value = null
    // Reset immediately: it must be able to cancel an in-flight or paused chart animation.
    const resetting = Promise.resolve().then(() => chart()?.reset())
    const prior = active
    const task = (async () => {
      try {
        await resetting
        await prior
        if (!current(token)) return
        capture(0)
        chart()?.setInstant(true)
        try {
          for (let i = 0; i < index; i++) {
            if (!current(token)) return
            await runStep(steps.value[i]!, token, true)
          }
        } finally {
          chart()?.setInstant(false)
        }
      } catch (error) {
        if (current(token)) throw error
      } finally {
        if (current(token) && status.value === 'busy') status.value = 'idle'
      }
    })()
    active = task.catch(() => {})
    return task
  }

  /** Loads new steps and shows the chart as it is after `startIndex` of them. */
  function load(input: ChartSimulationStep[], startIndex = 0): Promise<void> {
    const ids = new Set<string>()
    for (const step of input) {
      if (!step.id || ids.has(step.id))
        throw new Error('Simulation step IDs must be nonempty and unique.')
      ids.add(step.id)
    }
    steps.value = input.map(copyStep)
    return replace(Math.min(startIndex, input.length)).catch((error: unknown) => {
      console.error('Failed to reset simulation chart:', error)
    })
  }

  function appendSteps(input: ChartSimulationStep[]): void {
    if (status.value !== 'idle') {
      throw new Error(
        'Pause playback and wait for the current operation to finish before adding steps.',
      )
    }
    const ids = new Set(steps.value.map((step) => step.id))
    for (const step of input) {
      if (!step.id || ids.has(step.id))
        throw new Error('Simulation step IDs must be nonempty and unique.')
      ids.add(step.id)
    }
    steps.value = [...steps.value, ...input.map(copyStep)]
  }

  /** `shouldStop` is asked before each step; returning true ends playback there. */
  async function play(shouldStop?: (index: number) => boolean): Promise<void> {
    if (status.value === 'paused') return resume()
    if (playback) return playback
    const token = generation
    const prior = active
    status.value = 'playing'
    playbackToken = token
    const task = (async () => {
      try {
        await prior
        while (current(token) && stepIndex.value < steps.value.length) {
          await waitWhilePaused(token)
          if (!current(token) || shouldStop?.(stepIndex.value)) break
          await runStep(steps.value[stepIndex.value]!, token, false)
        }
      } catch (error) {
        if (current(token)) throw error
      } finally {
        if (current(token)) {
          if (playbackToken === token) playback = null
          status.value = 'idle'
        }
      }
    })()
    playback = task
    active = task.catch(() => {})
    return task
  }

  function pause(): void {
    if (status.value !== 'playing') return
    status.value = 'paused'
    chart()?.pauseAnimations()
    delayControl?.pause()
  }

  function resume(): Promise<void> {
    if (status.value === 'paused') {
      status.value = 'playing'
      chart()?.resumeAnimations()
      delayControl?.resume()
      wake()
    }
    return playback ?? Promise.resolve()
  }

  async function seek(index: number, animatePrevious = false): Promise<void> {
    if (!Number.isSafeInteger(index) || index < 0 || index > steps.value.length) {
      throw new RangeError('Step index is out of range.')
    }
    const token = interrupt()
    // Cancel any in-flight play loop so it cannot resume from a stale index
    // after this seek rebuilds the chart.
    playback = null
    const prior = active
    const startIndex = stepIndex.value
    const targetSnapshot = snapshots.get(index)
    const stableSnapshot = snapshots.get(startIndex)
    const interruptedPlayback = status.value === 'playing' || status.value === 'paused'
    const reversing =
      animatePrevious &&
      index === startIndex - 1 &&
      status.value !== 'busy' &&
      !!targetSnapshot &&
      actionSnapshots.get(startIndex)?.length === steps.value[startIndex - 1]!.actions.length + 1
    status.value = 'busy'
    // Stop an in-flight (or paused) action before restoring the last completed state.
    const stabilizing = Promise.resolve().then(async () => {
      if (!current(token)) return
      const snapshot = reversing
        ? interruptedPlayback
          ? stableSnapshot
          : null
        : (targetSnapshot ?? stableSnapshot)
      if (snapshot) await restore(snapshot)
    })
    const task = (async () => {
      try {
        await stabilizing
        await prior
        if (!current(token)) return
        if (reversing) {
          const step = steps.value[startIndex - 1]!
          const frames = actionSnapshots.get(startIndex)!
          for (let i = step.actions.length - 1; i >= 0; i--) {
            if (!current(token)) return
            const action = step.actions[i]!
            const priorState = frames[i]!
            if (action.type === 'gantt:promote-from-queue') {
              await chart()?.demoteToQueue(action.segment.id, priorState.chart)
            } else if (action.type !== 'delay' && action.type !== 'text:update') {
              await chart()?.transitionToState(priorState.chart)
            }
          }
          if (!current(token)) return
          title.value = targetSnapshot!.title
          description.value = targetSnapshot!.description
          message.value = targetSnapshot!.message
          stepIndex.value = index
        } else if (targetSnapshot) {
          title.value = targetSnapshot.title
          description.value = targetSnapshot.description
          message.value = targetSnapshot.message
          stepIndex.value = index
        } else {
          // No snapshot for target: rebuild from the initial empty chart.
          // Replaying from `startIndex` cannot move backward and would
          // corrupt the chart when seeking forward from a fresh load.
          if (startIndex > 0) await chart()?.reset()
          if (!current(token)) return
          snapshots.clear()
          actionSnapshots.clear()
          title.value = ''
          description.value = ''
          message.value = null
          stepIndex.value = 0
          capture(0)
          chart()?.setInstant(true)
          try {
            for (let i = 0; i < index; i++) {
              if (!current(token)) return
              await runStep(steps.value[i]!, token, true)
            }
          } finally {
            chart()?.setInstant(false)
          }
        }
      } catch (error) {
        if (current(token)) throw error
      } finally {
        if (current(token)) status.value = 'idle'
      }
    })()
    active = task.catch(() => {})
    return task
  }

  function next(): Promise<void> {
    if (status.value === 'playing' || status.value === 'paused')
      return seek(Math.min(steps.value.length, stepIndex.value + 1))
    const token = generation
    const prior = active
    status.value = 'busy'
    const task = (async () => {
      try {
        await prior
        if (current(token) && stepIndex.value < steps.value.length) {
          await runStep(steps.value[stepIndex.value]!, token, false)
        }
      } catch (error) {
        if (current(token)) throw error
      } finally {
        if (current(token)) status.value = 'idle'
      }
    })()
    active = task.catch(() => {})
    return task
  }

  function previous(): Promise<void> {
    return seek(Math.max(0, stepIndex.value - 1), true)
  }

  function reset(): Promise<void> {
    return replace(0)
  }

  function registerHandler(type: `custom:${string}`, handler: SimulationHandler): void {
    handlers.set(type, handler)
  }

  onScopeDispose(() => {
    disposed = true
    interrupt()
    void chart()?.reset()
  }, true)

  return {
    steps,
    stepIndex,
    title,
    description,
    message,
    status,
    load,
    appendSteps,
    play,
    pause,
    resume,
    next,
    previous,
    reset,
    seek,
    registerHandler,
  }
}
