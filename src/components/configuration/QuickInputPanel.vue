<script setup lang="ts">
import { Minus, Plus, Shuffle } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { PROCESS_COUNT_MAX, PROCESS_COUNT_MIN } from '@/data/mockData'

const props = defineProps<{
  count: number
  canIncrease: boolean
  canDecrease: boolean
}>()

const emit = defineEmits<{
  (event: 'update:count', value: number): void
  (event: 'randomize'): void
}>()

const { t } = useI18n()

function clamp(value: number) {
  return Math.min(Math.max(value, PROCESS_COUNT_MIN), PROCESS_COUNT_MAX)
}

function setCount(value: number | string) {
  const parsed = Number(value)

  if (Number.isNaN(parsed)) {
    emit('update:count', PROCESS_COUNT_MIN)
    return
  }

  emit('update:count', clamp(parsed))
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <InputGroup class="h-10">
      <InputGroupAddon>
        <Button
          variant="ghost"
          size="icon-xs"
          :disabled="!props.canDecrease"
          :aria-label="t('quickInput.decrease')"
          @click="setCount(count - 1)"
        >
          <Minus />
        </Button>
      </InputGroupAddon>

      <InputGroupInput
        :model-value="count"
        type="number"
        inputmode="numeric"
        :min="PROCESS_COUNT_MIN"
        :max="PROCESS_COUNT_MAX"
        class="text-center font-medium tabular-nums"
        :aria-label="t('quickInput.countLabel')"
        @update:model-value="setCount"
      />

      <InputGroupAddon align="inline-end">
        <Button
          variant="ghost"
          size="icon-xs"
          :disabled="!props.canIncrease"
          :aria-label="t('quickInput.increase')"
          @click="setCount(count + 1)"
        >
          <Plus />
        </Button>
      </InputGroupAddon>
    </InputGroup>

    <Button
      variant="outline"
      class="border-primary/40 bg-primary/5 hover:bg-primary/10 w-full"
      @click="emit('randomize')"
    >
      <Shuffle data-icon="inline-start" />
      {{ t('quickInput.randomize') }}
    </Button>

    <p class="text-muted-foreground text-xs">
      {{ t('quickInput.rangeHint', { min: PROCESS_COUNT_MIN, max: PROCESS_COUNT_MAX }) }}
    </p>
    <p class="text-muted-foreground text-xs">
      {{ t('quickInput.summary') }}
    </p>
  </div>
</template>
