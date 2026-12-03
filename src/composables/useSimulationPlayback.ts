import type { SimulationStatus } from '../types/scheduler'
import { computed, ref } from 'vue'
import { MOCK_STEPS } from '../data/mockData'

export type PlaybackSpeed = 1 | 2 | 5

/**
 * Stage 1 placeholder playback. It only moves through representative mock
 * steps to demonstrate UI states; it does not compute a schedule.
 */
export function useSimulationPlayback() {
  const status = ref<SimulationStatus>('ready')
  const stepIndex = ref(0)
  const speed = ref<PlaybackSpeed>(1)

  const lastStepIndex = MOCK_STEPS.length - 1

  const currentStep = computed(() => MOCK_STEPS[stepIndex.value] ?? MOCK_STEPS[0]!)

  const canGoPrevious = computed(() => stepIndex.value > 0)

  const canGoNext = computed(() => stepIndex.value < lastStepIndex)

  const isPlaying = computed(() => status.value === 'running')

  function play() {
    if (status.value === 'completed') {
      stepIndex.value = 0
    }

    status.value = 'running'
  }

  function pause() {
    if (status.value === 'running') {
      status.value = 'paused'
    }
  }

  function togglePlayback() {
    if (status.value === 'running') {
      pause()
      return
    }

    play()
  }

  function reset() {
    status.value = 'ready'
    stepIndex.value = 0
  }

  function next() {
    if (!canGoNext.value) {
      status.value = 'completed'
      return
    }

    stepIndex.value += 1

    if (stepIndex.value === lastStepIndex) {
      status.value = 'completed'
    }
  }

  function previous() {
    if (!canGoPrevious.value) {
      return
    }

    stepIndex.value -= 1

    if (status.value === 'completed') {
      status.value = 'paused'
    }
  }

  function setSpeed(value: PlaybackSpeed) {
    speed.value = value
  }

  return {
    status,
    stepIndex,
    speed,
    currentStep,
    canGoPrevious,
    canGoNext,
    isPlaying,
    play,
    pause,
    togglePlayback,
    reset,
    next,
    previous,
    setSpeed,
  }
}
