<script setup lang="ts">
import type { PlaybackSpeed } from '@/composables/useSimulationPlayback'
import type { SimulationStep, TimelineSegment } from '@/types/scheduler'
import { ChartGantt, PanelTopClose } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { computed } from 'vue'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { ScrollArea } from '@/components/ui/scroll-area'
import GanttPlaceholder from './GanttPlaceholder.vue'
import PlaybackControls from './PlaybackControls.vue'
import SimulationInfo from './SimulationInfo.vue'

const props = defineProps<{
  isPlaying: boolean
  canGoPrevious: boolean
  canGoNext: boolean
  speed: PlaybackSpeed
  step: SimulationStep
  status: 'initial' | 'ready' | 'running' | 'paused' | 'completed'
  activeSegmentIndex: number
  segments: TimelineSegment[]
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
}>()

const { t } = useI18n()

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
      <div class="flex min-w-0 items-center gap-2">
        <ChartGantt class="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
        <h2 class="truncate text-sm font-medium">
          {{ t('playground.title') }}
        </h2>
        <Badge :variant="statusVariant" class="capitalize">
          {{ t(`playground.states.${props.status}`) }}
        </Badge>
      </div>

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
    </header>

    <ScrollArea class="min-h-0 flex-1">
      <div class="flex h-full min-h-full flex-col p-1 sm:p-2">
        <div class="my-auto flex w-full shrink-0 flex-col gap-3">
          <div class="mx-auto flex w-full max-w-4xl items-center gap-2">
            <ChartGantt class="text-muted-foreground size-4" aria-hidden="true" />
            <h3 class="text-sm font-medium">
              {{ t('playground.chartTitle') }}
            </h3>
          </div>

          <GanttPlaceholder :active-index="props.activeSegmentIndex" :segments="props.segments" />

          <p class="text-muted-foreground text-center text-xs">
            {{ t('playground.chartPlaceholder') }}
          </p>
        </div>
      </div>
    </ScrollArea>

    <footer class="bg-background/95 sticky bottom-0 z-10 shrink-0 space-y-3 border-t py-3 md:px-4">
      <SimulationInfo :step="props.step" />

      <div class="flex justify-center px-2">
        <PlaybackControls
          :is-playing="props.isPlaying"
          :can-go-previous="props.canGoPrevious"
          :can-go-next="props.canGoNext"
          :speed="props.speed"
          :completed="props.status === 'completed'"
          @toggle="emit('toggle')"
          @reset="emit('reset')"
          @previous="emit('previous')"
          @next="emit('next')"
          @update:speed="emit('update:speed', $event)"
        />
      </div>
    </footer>
  </section>
</template>
