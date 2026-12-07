<script setup lang="ts">
import { Calculator } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { FORMULA_DEFINITIONS } from '@/components/formula/formulaDefinitions'
import MetricFormula from '@/components/formula/MetricFormula.vue'
import { Card, CardContent } from '@/components/ui/card'

const { t } = useI18n()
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
        v-for="formula in FORMULA_DEFINITIONS"
        :key="formula.key"
        size="sm"
        class="ring-primary/30 gap-2 py-0"
      >
        <CardContent class="flex flex-col gap-2 px-4 py-3">
          <MetricFormula :definition="formula" />
          <p class="text-muted-foreground text-xs leading-snug">
            {{ t(`educational.formulas.${formula.descriptionKey}`) }}
          </p>
        </CardContent>
      </Card>
    </div>
  </section>
</template>
