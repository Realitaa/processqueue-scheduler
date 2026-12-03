<script setup lang="ts">
import type { AlgorithmDefinition } from '@/types/scheduler'
import { useI18n } from 'vue-i18n'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DEFAULT_TIME_QUANTUM } from '@/data/mockData'

const props = defineProps<{
  algorithm: AlgorithmDefinition
  timeQuantum: number
}>()

const emit = defineEmits<{
  (event: 'update:timeQuantum', value: number): void
}>()

const { t } = useI18n()

function setQuantum(raw: string | number) {
  const parsed = Math.round(Number(raw))

  if (Number.isNaN(parsed)) {
    emit('update:timeQuantum', DEFAULT_TIME_QUANTUM)
    return
  }

  emit('update:timeQuantum', Math.min(Math.max(parsed, 1), 10))
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <template v-if="props.algorithm.parameter === 'time-quantum'">
      <div class="flex flex-col gap-1.5">
        <Label for="time-quantum">{{ t('parameters.timeQuantum') }}</Label>
        <Input
          id="time-quantum"
          :model-value="props.timeQuantum"
          type="number"
          inputmode="numeric"
          min="1"
          max="10"
          class="w-24 tabular-nums"
          @update:model-value="setQuantum"
        />
        <p class="text-muted-foreground text-xs">
          {{ t('parameters.timeQuantumHint') }}
        </p>
      </div>
    </template>

    <template v-else-if="props.algorithm.parameter === 'priority'">
      <p class="text-muted-foreground text-sm">
        {{ t('parameters.priorityScaleDescription') }}
      </p>
    </template>

    <p v-else class="text-muted-foreground text-sm">
      {{ t('sidebar.parametersEmpty') }}
    </p>
  </div>
</template>
