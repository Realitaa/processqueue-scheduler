<script setup lang="ts">
import type { PlaybackSpeed } from '@/composables/useSimulationPlayback'
import type { SimulationStep } from '@/types/scheduler'
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from '@lucide/vue'
import { animate } from 'animejs'
import { usePreferredReducedMotion } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

const props = defineProps<{
  isPlaying: boolean
  isBusy?: boolean
  /** True while a prediction must be answered before playback can move on. */
  isBlocked?: boolean
  canGoPrevious: boolean
  canGoNext: boolean
  speed: PlaybackSpeed
  completed: boolean
  step: SimulationStep
  animationDuration: number
}>()

const emit = defineEmits<{
  (event: 'toggle'): void
  (event: 'reset'): void
  (event: 'previous'): void
  (event: 'next'): void
  (event: 'update:speed', value: PlaybackSpeed): void
}>()

const { t } = useI18n()

const speeds: PlaybackSpeed[] = [1, 2, 5]

// --- Animated current time -------------------------------------------------
// Counts toward the step time with Anime.js; text stays in theme foreground.
const reducedMotion = usePreferredReducedMotion()
const timeTextEl = ref<HTMLElement | null>(null)
const counter = { value: props.step.time }
let timeTween: ReturnType<typeof animate> | undefined

function renderTime() {
  if (timeTextEl.value) timeTextEl.value.textContent = String(Math.round(counter.value))
}

watch(
  () => props.step.time,
  (target) => {
    const from = counter.value
    timeTween?.cancel()
    timeTween = undefined
    const duration = reducedMotion.value === 'reduce' ? 0 : Math.max(0, props.animationDuration)
    if (duration === 0 || from === target) {
      counter.value = target
      renderTime()
      return
    }
    timeTween = animate(counter, {
      value: [from, target],
      duration,
      ease: 'inOutCubic',
      onUpdate: () => renderTime(),
      onComplete: () => renderTime(),
    })
  },
)

watch(
  () => props.isPlaying,
  (playing) => {
    if (!timeTween) return
    if (playing) timeTween.resume()
    else if (!props.completed) timeTween.pause()
  },
)

onMounted(() => renderTime())

onUnmounted(() => {
  timeTween?.cancel()
})
</script>

<template>
  <div
    class="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 px-2 text-xs sm:grid-cols-[1fr_auto_1fr] sm:px-3"
  >
    <div
      class="col-start-1 row-start-1 flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2"
    >
      <span class="text-muted-foreground">{{ t('playground.currentTime') }}</span>
      <span ref="timeValueEl" class="font-mono text-sm font-semibold tabular-nums sm:text-xl">
        <span ref="timeTextEl" />
        <span class="text-xs font-normal sm:text-sm">ms</span>
      </span>
    </div>

    <div
      class="col-span-2 col-start-1 row-start-2 flex flex-wrap items-center justify-center gap-1.5 sm:col-span-1 sm:col-start-2 sm:row-start-1"
    >
      <Button
        :variant="props.isPlaying ? 'secondary' : 'default'"
        size="sm"
        :disabled="(props.isBusy || props.isBlocked) && !props.isPlaying"
        @click="emit('toggle')"
      >
        <Pause v-if="props.isPlaying" data-icon="inline-start" />
        <Play v-else data-icon="inline-start" />
        {{ props.isPlaying ? t('controls.pause') : t('controls.play') }}
      </Button>

      <Tooltip>
        <TooltipTrigger as-child>
          <Button
            variant="ghost"
            size="icon-sm"
            :aria-label="t('controls.reset')"
            @click="emit('reset')"
          >
            <RotateCcw />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">{{ t('controls.reset') }}</TooltipContent>
      </Tooltip>

      <div class="bg-border mx-0.5 h-5 w-px" role="presentation" />

      <Tooltip>
        <TooltipTrigger as-child>
          <Button
            variant="ghost"
            size="icon-sm"
            :disabled="!props.canGoPrevious || props.isBusy"
            :aria-label="t('controls.previous')"
            @click="emit('previous')"
          >
            <SkipBack />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">{{ t('controls.previous') }}</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger as-child>
          <Button
            variant="ghost"
            size="icon-sm"
            :disabled="!props.canGoNext || props.isBusy || props.isBlocked"
            :aria-label="t('controls.next')"
            @click="emit('next')"
          >
            <SkipForward />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">{{ t('controls.next') }}</TooltipContent>
      </Tooltip>
    </div>

    <div class="col-start-2 row-start-1 flex items-center gap-1.5 justify-self-end sm:col-start-3">
      <span class="text-muted-foreground hidden sm:inline">{{ t('controls.speed') }}</span>

      <ToggleGroup
        type="single"
        size="sm"
        variant="outline"
        :model-value="String(props.speed)"
        :aria-label="t('controls.speed')"
        @update:model-value="
          (value) => value && emit('update:speed', Number(value) as PlaybackSpeed)
        "
      >
        <ToggleGroupItem
          v-for="value in speeds"
          :key="value"
          :value="String(value)"
          class="font-mono text-xs tabular-nums"
        >
          {{ t('controls.speedLabel', { value }) }}
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  </div>
</template>
