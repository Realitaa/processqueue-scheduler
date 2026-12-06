<script setup lang="ts">
import type { SimulationStep } from '@/types/scheduler'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
  step: SimulationStep
}>()

const { t } = useI18n()
</script>

<template>
  <dl
    class="grid grid-cols-2 items-center gap-x-3 gap-y-3 px-2 text-xs sm:grid-cols-[1fr_auto_1fr] sm:px-3"
  >
    <div class="col-start-1 row-start-1 flex flex-col gap-0.5">
      <dt class="text-muted-foreground">
        {{ t('playground.currentTime') }}
      </dt>
      <dd class="font-mono text-sm font-medium tabular-nums">
        {{ props.step.time }}
      </dd>
    </div>

    <div
      class="col-span-2 col-start-1 row-start-2 flex justify-center sm:col-span-1 sm:col-start-2 sm:row-start-1"
    >
      <slot />
    </div>

    <div class="col-start-2 row-start-1 flex flex-col gap-0.5 justify-self-end sm:col-start-3">
      <dt class="text-muted-foreground text-right">
        {{ t('playground.cpuState') }}
      </dt>
      <dd class="flex items-center justify-end gap-1.5 text-sm font-medium capitalize">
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
