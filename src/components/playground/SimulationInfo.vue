<script setup lang="ts">
import type { SimulationStep } from '@/types/scheduler'
import { useI18n } from 'vue-i18n'
import { Badge } from '@/components/ui/badge'

const props = defineProps<{
  step: SimulationStep
}>()

const { t } = useI18n()
</script>

<template>
  <dl class="grid grid-cols-2 gap-x-4 gap-y-2 px-2 text-xs sm:grid-cols-4 sm:px-3">
    <div class="flex flex-col gap-0.5">
      <dt class="text-muted-foreground">
        {{ t('playground.currentTime') }}
      </dt>
      <dd class="font-mono text-sm font-medium tabular-nums">
        {{ props.step.time }}
      </dd>
    </div>

    <div class="flex flex-col gap-0.5">
      <dt class="text-muted-foreground">
        {{ t('playground.runningProcess') }}
      </dt>
      <dd class="font-mono text-sm font-medium">
        {{ props.step.runningLabel ?? t('playground.idle') }}
      </dd>
    </div>

    <div class="flex min-w-0 flex-col gap-0.5">
      <dt class="text-muted-foreground">
        {{ t('playground.readyQueue') }}
      </dt>
      <dd class="flex min-w-0 flex-wrap gap-1">
        <Badge
          v-for="item in props.step.readyQueue"
          :key="item"
          variant="secondary"
          class="font-mono"
        >
          {{ item }}
        </Badge>
        <span v-if="props.step.readyQueue.length === 0" class="text-muted-foreground">
          {{ t('playground.queueEmpty') }}
        </span>
      </dd>
    </div>

    <div class="flex flex-col gap-0.5">
      <dt class="text-muted-foreground">
        {{ t('playground.cpuState') }}
      </dt>
      <dd class="flex items-center gap-1.5 text-sm font-medium capitalize">
        <span
          class="size-2 rounded-full"
          :class="props.step.cpuState === 'idle' ? 'bg-muted-foreground' : 'bg-primary'"
          aria-hidden="true"
        />
        {{ props.step.cpuState }}
      </dd>
    </div>
  </dl>
</template>
