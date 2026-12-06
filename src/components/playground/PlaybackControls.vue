<script setup lang="ts">
import type { PlaybackSpeed } from '@/composables/useSimulationPlayback'
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

const props = defineProps<{
  isPlaying: boolean
  isBusy?: boolean
  canGoPrevious: boolean
  canGoNext: boolean
  speed: PlaybackSpeed
  completed: boolean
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
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-1.5">
    <Button
      :variant="props.isPlaying ? 'secondary' : 'default'"
      size="sm"
      :disabled="props.isBusy && !props.isPlaying"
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
          :disabled="!props.canGoNext || props.isBusy"
          :aria-label="t('controls.next')"
          @click="emit('next')"
        >
          <SkipForward />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{{ t('controls.next') }}</TooltipContent>
    </Tooltip>

    <div class="bg-border mx-0.5 h-5 w-px" role="presentation" />

    <span class="text-muted-foreground hidden text-xs sm:inline">
      {{ t('controls.speed') }}
    </span>

    <ToggleGroup
      type="single"
      size="sm"
      variant="outline"
      :model-value="String(props.speed)"
      :aria-label="t('controls.speed')"
      @update:model-value="(value) => value && emit('update:speed', Number(value) as PlaybackSpeed)"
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
</template>
