<script setup lang="ts">
import type { ProcessResult } from '@/types/scheduler'
import type { FormulaDefinition } from './formulaDefinitions'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import MathFormula from '@/components/education/MathFormula.vue'
import { cn } from '@/utils/cn'

const props = withDefaults(
  defineProps<{
    /** Formula to render. Omit `values`/`result` to show name + TeX only. */
    definition: FormulaDefinition
    /** Source-column values in `definition.sources` order. */
    values?: number[]
    /** Process rows backing an average substitution. */
    result?: ProcessResult[]
    /** Final computed value; shows substitution + result lines when set. */
    computedValue?: number
    /** `onDark` renders the TeX in background color for dark tooltip surfaces. */
    tone?: 'default' | 'onDark'
    class?: string
  }>(),
  {
    values: undefined,
    result: undefined,
    computedValue: undefined,
    tone: 'default',
    class: undefined,
  },
)

const { t } = useI18n()

const substitution = computed(() =>
  props.values && props.computedValue !== undefined
    ? props.definition.substitution(props.values, props.result ?? [])
    : null,
)
</script>

<template>
  <div :class="cn('flex flex-col gap-0.5 text-left', props.class)">
    <span class="font-medium">
      {{ t(`educational.formulas.${props.definition.nameKey}`) }}
    </span>
    <MathFormula
      :expression="props.definition.expression"
      :label="t(`educational.formulas.${props.definition.nameKey}`)"
      :class="props.tone === 'onDark' ? 'text-background' : undefined"
    />
    <template v-if="props.computedValue !== undefined">
      <span v-if="substitution" class="font-mono">
        {{ props.definition.symbol }} = {{ substitution }}
      </span>
      <span class="font-mono font-medium">
        {{ props.definition.symbol }} = {{ props.computedValue }}
      </span>
    </template>
  </div>
</template>
