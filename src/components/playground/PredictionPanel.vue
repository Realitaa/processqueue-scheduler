<script setup lang="ts">
import type { PredictionView } from '@/composables/usePredictionMode'
import type { SelectionCriterion } from '@/algorithms/decisions'
import type { AlgorithmId, DecisionCandidate } from '@/types/scheduler'
import { CircleCheck, CircleX, RotateCcw } from '@lucide/vue'
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ProcessBadge from '@/components/education/ProcessBadge.vue'
import { Button } from '@/components/ui/button'
import { useDecisionReason } from '@/composables/useDecisionReason'

const props = defineProps<{
  algorithmId: AlgorithmId
  prediction: PredictionView
}>()

const emit = defineEmits<{
  (event: 'answer', id: string): void
  (event: 'skip'): void
  (event: 'continue'): void
  (event: 'restart'): void
  (event: 'review', stepIndex: number): void
}>()

const { t } = useI18n()
const { reasonText } = useDecisionReason()

/**
 * Data shown on each answer. Deliberately omits the response ratio and the
 * queue position, which are what the learner has to work out.
 */
const DETAILS: Record<
  AlgorithmId,
  Extract<SelectionCriterion, 'arrivalTime' | 'burstTime' | 'remainingTime' | 'priority'>[]
> = {
  fcfs: ['arrivalTime', 'burstTime'],
  'sjf-nonpreemptive': ['arrivalTime', 'burstTime'],
  'sjf-preemptive': ['arrivalTime', 'remainingTime'],
  'priority-nonpreemptive': ['arrivalTime', 'priority'],
  'priority-preemptive': ['arrivalTime', 'priority'],
  'round-robin': ['arrivalTime', 'remainingTime'],
  hrn: ['arrivalTime', 'burstTime'],
}

/** Recorded candidates are in selection order, so sort them to hide the answer. */
const options = computed(() =>
  [...(props.prediction.question?.decision.candidates ?? [])].sort((a, b) =>
    a.label.localeCompare(b.label, undefined, { numeric: true }),
  ),
)

const questionText = computed(() => {
  const decision = props.prediction.question?.decision
  if (!decision) return ''
  const running = decision.candidates.find((item) => item.id === decision.runningId)
  if (!running) return t('prediction.questionDispatch', { time: decision.time })
  const arrivals = options.value
    .filter((item) => item.arrivalTime === decision.time)
    .map((item) => item.label)
    .join(', ')
  return t('prediction.questionArrival', {
    running: running.label,
    arrivals,
    time: decision.time,
  })
})

function details(candidate: DecisionCandidate): string {
  return DETAILS[props.algorithmId]
    .map((key) => t(`prediction.details.${key}`, { value: candidate[key] }))
    .join(' · ')
}

const chosenLabel = computed(() => {
  const feedback = props.prediction.feedback
  return feedback?.point.decision.candidates.find((item) => item.id === feedback.chosenId)?.label
})

// The answered button disappears, so keep keyboard users in the panel.
const panel = ref<HTMLElement | null>(null)
watch(
  () => props.prediction.feedback,
  async (feedback) => {
    if (!feedback) return
    await nextTick()
    panel.value?.querySelector<HTMLElement>('[data-continue]')?.focus()
  },
)
</script>

<template>
  <div
    v-if="props.prediction.question || props.prediction.feedback || props.prediction.summary"
    ref="panel"
    class="border-primary/30 bg-card mx-2 max-h-[60%] shrink-0 overflow-y-auto rounded-xl border p-3 text-sm lg:mx-4"
    aria-live="polite"
  >
    <div v-if="props.prediction.question" class="flex flex-col gap-2">
      <p class="font-medium">{{ questionText }}</p>
      <div class="flex flex-wrap items-center gap-2">
        <Button
          v-for="candidate in options"
          :key="candidate.id"
          variant="outline"
          size="sm"
          @click="emit('answer', candidate.id)"
        >
          <ProcessBadge :label="candidate.label" />
          <span class="text-xs font-normal">{{ details(candidate) }}</span>
        </Button>
        <Button variant="ghost" size="sm" @click="emit('skip')">{{ t('prediction.skip') }}</Button>
      </div>
    </div>

    <div v-else-if="props.prediction.feedback" class="flex items-start gap-3">
      <component
        :is="props.prediction.feedback.isCorrect ? CircleCheck : CircleX"
        class="mt-0.5 size-4 shrink-0"
        :class="props.prediction.feedback.isCorrect ? 'text-primary' : 'text-destructive'"
        aria-hidden="true"
      />
      <p class="min-w-0 flex-1 leading-relaxed">
        <span class="font-medium">
          {{
            props.prediction.feedback.isCorrect
              ? t('prediction.correct')
              : t('prediction.incorrect', { label: chosenLabel })
          }}
        </span>
        {{ reasonText(props.algorithmId, props.prediction.feedback.point.decision) }}
      </p>
      <Button size="sm" class="shrink-0" data-continue @click="emit('continue')">
        {{ t('prediction.continue') }}
      </Button>
    </div>

    <div v-else-if="props.prediction.summary" class="flex flex-col gap-2">
      <div class="flex items-start justify-between gap-3">
        <p class="font-medium">
          <template v-if="props.prediction.summary.total === 0">
            {{ t('prediction.noQuestions') }}
          </template>
          <template v-else>
            {{
              t('prediction.summary', {
                correct: props.prediction.summary.correct,
                total: props.prediction.summary.total,
              })
            }}
            <span v-if="props.prediction.summary.skipped > 0" class="font-normal">
              {{ t('prediction.skipped', { count: props.prediction.summary.skipped }) }}
            </span>
          </template>
        </p>
        <Button
          v-if="props.prediction.summary.total > 0"
          size="sm"
          variant="outline"
          class="shrink-0"
          @click="emit('restart')"
        >
          <RotateCcw data-icon="inline-start" />
          {{ t('prediction.restart') }}
        </Button>
      </div>
      <div
        v-if="props.prediction.summary.mistakes.length > 0"
        class="flex flex-wrap items-center gap-2"
      >
        <span class="text-muted-foreground text-xs">{{ t('prediction.review') }}</span>
        <Button
          v-for="mistake in props.prediction.summary.mistakes"
          :key="mistake.point.id"
          size="sm"
          variant="outline"
          class="font-mono"
          :aria-label="t('prediction.reviewAt', { time: mistake.point.decision.time })"
          @click="emit('review', mistake.point.revealIndex)"
        >
          {{ mistake.point.decision.time }}ms
        </Button>
      </div>
    </div>
  </div>
</template>
