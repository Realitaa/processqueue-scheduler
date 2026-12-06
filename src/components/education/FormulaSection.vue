<script setup lang="ts">
import { Calculator } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import MathFormula from '@/components/education/MathFormula.vue'
import { Card, CardContent } from '@/components/ui/card'

const { t } = useI18n()

const formulas = [
  {
    key: 'turnaround',
    expression: String.raw`TAT = CT - AT`,
  },
  {
    key: 'waiting',
    expression: String.raw`WT = TAT - BT`,
  },
  {
    key: 'response',
    expression: String.raw`RT = FirstStartTime - AT`,
  },
  {
    key: 'averageTurnaround',
    expression: String.raw`\text{Average TAT} = \frac{\sum TAT}{n}`,
  },
  {
    key: 'averageWaiting',
    expression: String.raw`\text{Average WT} = \frac{\sum WT}{n}`,
  },
  {
    key: 'averageResponse',
    expression: String.raw`\text{Average RT} = \frac{\sum RT}{n}`,
  },
] as const
</script>

<template>
  <section class="flex flex-col gap-3">
    <div class="flex flex-col gap-1">
      <h2 class="flex items-center gap-2 text-base font-medium">
        <Calculator class="text-primary size-4" aria-hidden="true" />
        {{ t('educational.formulasTitle') }}
      </h2>
      <p class="text-muted-foreground text-sm">
        {{ t('educational.formulasDescription') }}
      </p>
    </div>

    <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Card
        v-for="formula in formulas"
        :key="formula.key"
        size="sm"
        class="ring-primary/30 gap-2 py-0"
      >
        <CardContent class="flex flex-col gap-2 px-4 py-3">
          <p class="text-sm font-medium">
            {{ t(`educational.formulas.${formula.key}`) }}
          </p>
          <MathFormula
            :expression="formula.expression"
            :label="t(`educational.formulas.${formula.key}`)"
          />
          <p class="text-muted-foreground text-xs leading-snug">
            {{ t(`educational.formulas.${formula.key}Description`) }}
          </p>
        </CardContent>
      </Card>
    </div>
  </section>
</template>
