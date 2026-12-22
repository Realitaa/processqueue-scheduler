import type { SimulationStatus, SimulationStep } from '../types/scheduler'
import type { ChartSimulationStep } from '../types/simulation'
import type { GanttChartExpose } from '../types/gantt'
import { computed, ref } from 'vue'
import { useAlgorithmManager } from './useAlgorithmManager'

export type PlaybackSpeed = 1 | 2 | 5

const BASE_MS = 1000
const QUEUE_MS = 450

/**
 * Playback over the backup imperative chart engine.
 *
 * `chartRef` must resolve to the live `GanttChart` expose. Callers load new
 * steps with `loadScenario`; any load resets step index to 0. `shouldStop`
 * may end continuous playback before the step at the given index.
 */
export function useSimulationPlayback(
  chartRef: () => GanttChartExpose | null,
  shouldStop?: (index: number) => boolean,
) {
  const manager = useAlgorithmManager(chartRef)

  const speed = ref<PlaybackSpeed>(1)
  const scenarioMessage = computed(() => manager.message.value)
  const infoSteps = ref<SimulationStep[]>([])
  const loadError = ref<unknown>(null)

  const status = computed<SimulationStatus>(() => {
    const managerStatus = manager.status.value
    if (managerStatus === 'playing') return 'running'
    if (managerStatus === 'paused') return 'paused'
    if (managerStatus === 'busy') return 'running'
    if (manager.steps.value.length === 0) return 'initial'
    if (manager.stepIndex.value >= manager.steps.value.length) return 'completed'
    if (manager.stepIndex.value === 0) return 'ready'
    return 'paused'
  })

  const stepIndex = computed(() => manager.stepIndex.value)

  const currentStep = computed<SimulationStep>(() => {
    const indexed = infoSteps.value[manager.stepIndex.value]
    if (indexed) return indexed
    if (infoSteps.value.length > 0) return infoSteps.value[infoSteps.value.length - 1]!
    return { time: 0, runningLabel: null, readyQueue: [], cpuState: 'idle' }
  })

  const stepCount = computed(() => manager.steps.value.length)

  const canGoPrevious = computed(() => manager.stepIndex.value > 0)
  const canGoNext = computed(() => manager.stepIndex.value < manager.steps.value.length)
  const isPlaying = computed(() => manager.status.value === 'playing')

  const animationDuration = computed(() => BASE_MS / speed.value)
  const queueAnimationDuration = computed(() => QUEUE_MS / speed.value)

  function loadScenario(
    steps: ChartSimulationStep[],
    infos: SimulationStep[],
    startIndex = 0,
  ): Promise<void> {
    infoSteps.value = infos
    loadError.value = null
    try {
      return manager.load(steps, startIndex)
    } catch (error) {
      loadError.value = error
      return Promise.resolve()
    }
  }

  function play() {
    if (status.value === 'completed' || manager.stepIndex.value >= manager.steps.value.length) {
      void manager.reset().then(() => manager.play(shouldStop))
      return
    }
    void manager.play(shouldStop)
  }

  function pause() {
    manager.pause()
  }

  function togglePlayback() {
    if (manager.status.value === 'playing') {
      pause()
      return
    }
    if (manager.status.value === 'paused') {
      void manager.resume()
      return
    }
    play()
  }

  function reset() {
    void manager.reset()
  }

  function next() {
    void manager.next()
  }

  function previous() {
    void manager.previous()
  }

  function seekTo(index: number) {
    void manager.seek(index).catch(() => {})
  }

  function setSpeed(value: PlaybackSpeed) {
    speed.value = value
  }

  return {
    status,
    stepIndex,
    stepCount,
    speed,
    currentStep,
    canGoPrevious,
    canGoNext,
    isPlaying,
    animationDuration,
    queueAnimationDuration,
    scenarioMessage,
    loadError,
    manager,
    loadScenario,
    play,
    pause,
    togglePlayback,
    reset,
    next,
    previous,
    seekTo,
    setSpeed,
  }
}
