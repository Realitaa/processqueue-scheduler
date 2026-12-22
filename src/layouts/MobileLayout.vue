<script setup lang="ts">
import type { LearningCaseId } from '@/data/learningCases'
import type { ComparisonRow } from '@/lib/comparison'
import type { PredictionView } from '@/composables/usePredictionMode'
import type { PlaybackSpeed } from '@/composables/useSimulationPlayback'
import type { ChartSimulationStep, ScenarioMessage } from '@/types/simulation'
import type { GanttChartExpose } from '@/types/gantt'
import type {
  AlgorithmId,
  InputMode,
  ProcessRow,
  SchedulingDecision,
  SimulationStatus,
  SimulationStep,
  ProcessResult,
} from '@/types/scheduler'
import { PanelTopOpen } from '@lucide/vue'
import { usePreferredReducedMotion } from '@vueuse/core'
import { animate } from 'animejs'
import { useI18n } from 'vue-i18n'
import { nextTick, ref } from 'vue'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import MobileHeader from '@/components/layout/MobileHeader.vue'
import ConfigurationPanel from '@/components/configuration/ConfigurationPanel.vue'
import EducationalContent from '@/components/education/EducationalContent.vue'
import SimulationPlayground from '@/components/playground/SimulationPlayground.vue'
import { cn } from '@/utils/cn'

defineProps<{
  algorithmId: AlgorithmId
  inputMode: InputMode
  processCount: number
  processes: ProcessRow[]
  timeQuantum: number
  canAddProcess: boolean
  canRemoveProcess: boolean
  status: SimulationStatus
  step: SimulationStep
  steps: ChartSimulationStep[]
  stepIndex: number
  animationDuration: number
  queueAnimationDuration: number
  hasError?: boolean
  isBusy: boolean
  scenarioMessage: ScenarioMessage | null
  results: ProcessResult[]
  averages: { turnaroundTime: number; waitingTime: number; responseTime: number }
  speed: PlaybackSpeed
  isPlaying: boolean
  canGoPrevious: boolean
  canGoNext: boolean
  prediction: PredictionView
  decision: SchedulingDecision | null
  comparison: ComparisonRow[]
  activeCaseId: LearningCaseId | null
  confirmCaseLoad: boolean
}>()

const emit = defineEmits<{
  (event: 'update:algorithmId', value: AlgorithmId): void
  (event: 'update:inputMode', value: InputMode): void
  (event: 'update:processCount', value: number): void
  (event: 'update:timeQuantum', value: number): void
  (event: 'randomizeProcesses'): void
  (event: 'addProcess'): void
  (event: 'removeProcess', id: string): void
  (event: 'updateProcess', id: string, patch: Partial<Omit<ProcessRow, 'id' | 'label'>>): void
  (event: 'importProcesses', rows: ProcessRow[]): void
  (event: 'openSettings'): void
  (event: 'toggle'): void
  (event: 'reset'): void
  (event: 'previous'): void
  (event: 'next'): void
  (event: 'seek', index: number): void
  (event: 'loadCase', id: LearningCaseId): void
  (event: 'togglePrediction', enabled: boolean): void
  (event: 'answerPrediction', id: string): void
  (event: 'skipPrediction'): void
  (event: 'continuePrediction'): void
  (event: 'restartPrediction'): void
  (event: 'update:speed', value: PlaybackSpeed): void
}>()

const { t } = useI18n()
const reducedMotion = usePreferredReducedMotion()

const playgroundVisible = ref(true)
const playgroundRef = ref<HTMLDivElement | null>(null)
const animating = ref(false)

function hidePlayground() {
  const element = playgroundRef.value

  if (!element || animating.value) {
    return
  }

  if (reducedMotion.value === 'reduce') {
    playgroundVisible.value = false
    return
  }

  animating.value = true
  element.style.overflow = 'hidden'

  animate(element, {
    height: [element.offsetHeight, 0],
    paddingTop: [8, 0],
    paddingBottom: [12, 0],
    opacity: [1, 0],
    translateY: [0, -16],
    duration: 260,
    ease: 'inOutQuad',
    onComplete: () => {
      playgroundVisible.value = false
    },
  })
}

async function showPlayground() {
  if (!playgroundVisible.value) {
    playgroundVisible.value = true
    await nextTick()
  }

  const element = playgroundRef.value

  if (!element) {
    return
  }

  if (reducedMotion.value === 'reduce') {
    return
  }

  const targetHeight = element.offsetHeight

  animating.value = true
  element.style.overflow = 'hidden'

  animate(element, {
    height: [0, targetHeight],
    paddingTop: [0, 8],
    paddingBottom: [0, 12],
    opacity: [0, 1],
    translateY: [-16, 0],
    duration: 300,
    ease: 'outQuad',
    onComplete: () => {
      element.style.removeProperty('height')
      element.style.removeProperty('padding-top')
      element.style.removeProperty('padding-bottom')
      element.style.removeProperty('opacity')
      element.style.removeProperty('transform')
      element.style.removeProperty('overflow')
      animating.value = false
    },
  })
}

function onRestore() {
  void showPlayground()
}

const simulationRef = ref<InstanceType<typeof SimulationPlayground> | null>(null)

function getChartFromPlayground(): GanttChartExpose | null {
  return simulationRef.value?.getChart() ?? null
}

defineExpose({ getChart: getChartFromPlayground })

const sectionCardClass = cn('bg-card text-card-foreground ring-primary/30 rounded-2xl p-4 ring-1')
</script>

<template>
  <div class="bg-background min-h-dvh">
    <div class="bg-background/95 supports-backdrop-filter:backdrop-blur sticky top-0 z-30">
      <MobileHeader @open-settings="emit('openSettings')" />

      <div
        v-if="playgroundVisible"
        ref="playgroundRef"
        class="h-[min(30rem,calc(100dvh-4rem))] min-h-0 px-3 pt-2 pb-3"
      >
        <SimulationPlayground
          ref="simulationRef"
          :algorithm-id="algorithmId"
          :prediction="prediction"
          :status="status"
          :step="step"
          :steps="steps"
          :step-index="stepIndex"
          :animation-duration="animationDuration"
          :queue-animation-duration="queueAnimationDuration"
          :has-error="hasError"
          :is-busy="isBusy"
          :speed="speed"
          :is-playing="isPlaying"
          :can-go-previous="canGoPrevious"
          :can-go-next="canGoNext"
          show-hide-control
          @toggle="emit('toggle')"
          @reset="emit('reset')"
          @previous="emit('previous')"
          @next="emit('next')"
          @seek="emit('seek', $event)"
          @toggle-prediction="emit('togglePrediction', $event)"
          @answer-prediction="emit('answerPrediction', $event)"
          @skip-prediction="emit('skipPrediction')"
          @continue-prediction="emit('continuePrediction')"
          @restart-prediction="emit('restartPrediction')"
          @update:speed="emit('update:speed', $event)"
          @hide="hidePlayground"
        />
      </div>

      <div v-if="!playgroundVisible" class="border-primary/25 border-b px-4 py-1.5">
        <p class="text-muted-foreground truncate text-xs">
          {{ t('playground.states.' + status) }} · {{ t('playground.currentTime') }}
          {{ step.time }}
        </p>
      </div>
    </div>

    <main class="flex flex-col gap-4 px-3 pt-1 pb-16">
      <section :class="sectionCardClass">
        <ConfigurationPanel
          :algorithm-id="algorithmId"
          :input-mode="inputMode"
          :process-count="processCount"
          :processes="processes"
          :time-quantum="timeQuantum"
          :can-add-process="canAddProcess"
          :can-remove-process="canRemoveProcess"
          @update:algorithm-id="emit('update:algorithmId', $event)"
          @update:input-mode="emit('update:inputMode', $event)"
          @update:process-count="emit('update:processCount', $event)"
          @update:time-quantum="emit('update:timeQuantum', $event)"
          @randomize-processes="emit('randomizeProcesses')"
          @add-process="emit('addProcess')"
          @remove-process="emit('removeProcess', $event)"
          @update-process="(id, patch) => emit('updateProcess', id, patch)"
          @import-processes="emit('importProcesses', $event)"
        />
      </section>

      <section :class="cn(sectionCardClass, 'mx-1 flex flex-col gap-6')">
        <EducationalContent
          :processes="processes"
          :time-quantum="timeQuantum"
          :decision="decision"
          :comparison="comparison"
          :active-case-id="activeCaseId"
          :confirm-case-load="confirmCaseLoad"
          :revealed="prediction.revealed"
          @load-case="emit('loadCase', $event)"
          @select-algorithm="emit('update:algorithmId', $event)"
          :algorithm-id="algorithmId"
          :results="results"
          :averages="averages"
          :scenario-message="scenarioMessage"
          :scenario-steps="steps"
          :step-index="stepIndex"
          :is-busy="isBusy"
          @seek="emit('seek', $event)"
        />
      </section>
    </main>

    <div v-if="!playgroundVisible" class="fixed top-16 right-4 z-40">
      <Tooltip>
        <TooltipTrigger as-child>
          <Button
            size="icon-lg"
            class="shadow-lg"
            :aria-label="t('playground.show')"
            @click="onRestore"
          >
            <PanelTopOpen />
          </Button>
        </TooltipTrigger>
        <TooltipContent>{{ t('playground.show') }}</TooltipContent>
      </Tooltip>
    </div>
  </div>
</template>
