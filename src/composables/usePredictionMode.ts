import { computed, ref, watch, type Ref } from 'vue'
import { isPredictable, type DecisionPoint } from '../lib/prediction'

export interface PredictionFeedback {
  point: DecisionPoint
  chosenId: string
  isCorrect: boolean
}

export interface PredictionSummary {
  correct: number
  skipped: number
  total: number
  mistakes: PredictionFeedback[]
}

/** State rendered by the prediction UI. */
export interface PredictionView {
  enabled: boolean
  /** False while results would give upcoming answers away. */
  revealed: boolean
  question: DecisionPoint | null
  feedback: PredictionFeedback | null
  summary: PredictionSummary | null
}

/**
 * Prediction Mode: playback stops before each real scheduling choice until
 * the learner answers or skips it. Answers live for the current process set
 * and algorithm only.
 */
export function usePredictionMode(
  allPoints: Readonly<Ref<DecisionPoint[]>>,
  stepIndex: Readonly<Ref<number>>,
  stepCount: Readonly<Ref<number>>,
) {
  const enabled = ref(false)
  /** Point id → chosen process id, or null when skipped. */
  const answers = ref(new Map<string, string | null>())
  const feedbackId = ref<string | null>(null)
  const finished = ref(false)

  const points = computed(() => allPoints.value.filter(isPredictable))

  function toFeedback(point: DecisionPoint): PredictionFeedback | null {
    const chosenId = answers.value.get(point.id)
    if (!chosenId) return null
    return { point, chosenId, isCorrect: chosenId === point.decision.chosenId }
  }

  function nextQuestion(index: number): DecisionPoint | null {
    if (!enabled.value) return null
    return (
      points.value.find((point) => point.stopIndex === index && !answers.value.has(point.id)) ??
      null
    )
  }

  const feedback = computed(() => {
    const point = points.value.find((item) => item.id === feedbackId.value)
    return point ? toFeedback(point) : null
  })
  const question = computed(() => (feedback.value ? null : nextQuestion(stepIndex.value)))
  const isBlocked = computed(() => question.value !== null || feedback.value !== null)

  const summary = computed<PredictionSummary | null>(() => {
    if (!enabled.value || !finished.value) return null
    const given = points.value.map(toFeedback).filter((item) => item !== null)
    return {
      correct: given.filter((item) => item.isCorrect).length,
      skipped: points.value.length - given.length,
      total: points.value.length,
      mistakes: given.filter((item) => !item.isCorrect),
    }
  })

  const view = computed<PredictionView>(() => ({
    enabled: enabled.value,
    revealed: !enabled.value || finished.value,
    question: question.value,
    feedback: feedback.value,
    summary: summary.value,
  }))

  function clear() {
    answers.value = new Map()
    feedbackId.value = null
    finished.value = false
  }

  function setEnabled(value: boolean) {
    enabled.value = value
    clear()
  }

  function answer(chosenId: string) {
    const point = question.value
    if (!point) return
    answers.value.set(point.id, chosenId)
    feedbackId.value = point.id
  }

  function skip() {
    if (question.value) answers.value.set(question.value.id, null)
  }

  function dismissFeedback() {
    feedbackId.value = null
  }

  watch(allPoints, clear)
  watch(stepIndex, (index) => {
    feedbackId.value = null
    if (index > 0 && index >= stepCount.value) finished.value = true
  })

  return {
    view,
    isBlocked,
    /** Playback guard: true when a question is waiting at `index`. */
    shouldStop: (index: number) => nextQuestion(index) !== null,
    setEnabled,
    answer,
    skip,
    dismissFeedback,
    clear,
  }
}
