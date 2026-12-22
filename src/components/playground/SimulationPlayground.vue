<script setup lang="ts">
import type { PlaybackSpeed } from '@/composables/useSimulationPlayback'
import type { PredictionView } from '@/composables/usePredictionMode'
import type { AlgorithmId, SimulationStep } from '@/types/scheduler'
import type { ChartSimulationStep } from '@/types/simulation'
import type { GanttChartExpose } from '@/types/gantt'
import { ChartGantt, PanelTopClose } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { computed, ref, useId } from 'vue'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import GanttChartHost from './GanttChartHost.vue'
import PlaybackControls from './PlaybackControls.vue'
import PredictionPanel from './PredictionPanel.vue'

const props = defineProps<{
  algorithmId: AlgorithmId
  prediction: PredictionView
  isPlaying: boolean
  isBusy?: boolean
  canGoPrevious: boolean
  canGoNext: boolean
  speed: PlaybackSpeed
  step: SimulationStep
  status: 'initial' | 'ready' | 'running' | 'paused' | 'completed'
  steps: ChartSimulationStep[]
  stepIndex: number
  animationDuration: number
  queueAnimationDuration: number
  hasError?: boolean
  /** Shows the mobile-only hide control. */
  showHideControl?: boolean
}>()

const emit = defineEmits<{
  (event: 'toggle'): void
  (event: 'reset'): void
  (event: 'previous'): void
  (event: 'next'): void
  (event: 'update:speed', value: PlaybackSpeed): void
  (event: 'hide'): void
  (event: 'seek', index: number): void
  (event: 'togglePrediction', enabled: boolean): void
  (event: 'answerPrediction', id: string): void
  (event: 'skipPrediction'): void
  (event: 'continuePrediction'): void
  (event: 'restartPrediction'): void
}>()

const host = ref<InstanceType<typeof GanttChartHost> | null>(null)

function getChart(): GanttChartExpose | null {
  return host.value?.getChart() ?? null
}

defineExpose({ getChart })

const { t } = useI18n()
const predictionToggleId = useId()

const statusVariant = computed(() => {
  switch (props.status) {
    case 'running':
      return 'default'
    case 'paused':
      return 'secondary'
    case 'completed':
      return 'outline'
    default:
      return 'secondary'
  }
})
</script>

<template>
  <section class="flex h-full min-h-0 flex-col gap-3 overflow-hidden">
    <header class="flex items-center justify-between gap-2">
      <div class="flex min-w-0 items-center gap-2 pl-2 lg:pl-4">
        <ChartGantt class="text-primary size-4 shrink-0" aria-hidden="true" />
        <h2 class="truncate text-sm font-medium">
          {{ t('playground.title') }}
        </h2>
        <Badge :variant="statusVariant" class="capitalize">
          {{ t(`playground.states.${props.status}`) }}
        </Badge>
      </div>

      <div class="flex shrink-0 items-center gap-2 pr-2 lg:pr-4">
        <Label :for="predictionToggleId" class="text-xs">{{ t('prediction.toggle') }}</Label>
        <Switch
          :id="predictionToggleId"
          size="sm"
          :model-value="props.prediction.enabled"
          @update:model-value="emit('togglePrediction', $event)"
        />
        <Tooltip v-if="props.showHideControl">
          <TooltipTrigger as-child>
            <Button
              variant="ghost"
              size="icon-sm"
              :aria-label="t('playground.hide')"
              @click="emit('hide')"
            >
              <PanelTopClose />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{{ t('playground.hide') }}</TooltipContent>
        </Tooltip>
      </div>
    </header>

    <div
      class="bg-primary/5 flex min-h-0 flex-1 items-center justify-center overflow-hidden p-1 sm:p-2"
    >
      <div class="mx-auto w-full">
        <GanttChartHost
          ref="host"
          :steps="props.steps"
          :step-index="props.stepIndex"
          :has-error="props.hasError"
          :animation-duration="props.animationDuration"
          :queue-animation-duration="props.queueAnimationDuration"
        />
      </div>
    </div>

    <PredictionPanel
      :algorithm-id="props.algorithmId"
      :prediction="props.prediction"
      @answer="emit('answerPrediction', $event)"
      @skip="emit('skipPrediction')"
      @continue="emit('continuePrediction')"
      @restart="emit('restartPrediction')"
      @review="emit('seek', $event)"
    />

    <footer
      class="bg-background/95 border-primary/25 sticky bottom-0 z-10 shrink-0 border-t py-3 lg:px-4"
    >
      <div class="flex justify-center px-2">
        <div class="w-full max-w-6xl">
          <PlaybackControls
            :is-playing="props.isPlaying"
            :is-busy="props.isBusy"
            :is-blocked="Boolean(props.prediction.question || props.prediction.feedback)"
            :can-go-previous="props.canGoPrevious"
            :can-go-next="props.canGoNext"
            :speed="props.speed"
            :completed="props.status === 'completed'"
            :step="props.step"
            :animation-duration="props.animationDuration"
            @toggle="emit('toggle')"
            @reset="emit('reset')"
            @previous="emit('previous')"
            @next="emit('next')"
            @update:speed="emit('update:speed', $event)"
          />
        </div>
      </div>
    </footer>
  </section>
</template>
