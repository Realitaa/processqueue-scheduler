<script setup lang="ts">
import type { AlgorithmId } from '@/types/scheduler'
import { useI18n } from 'vue-i18n'
import { computed } from 'vue'
import CalculationResults from './CalculationResults.vue'
import ExplanationSection from './ExplanationSection.vue'
import FormulaSection from './FormulaSection.vue'
import ProsConsCards from './ProsConsCards.vue'
import ScenarioCard from './ScenarioCard.vue'
import { MOCK_AVERAGES, MOCK_RESULTS } from '@/data/mockData'

const props = defineProps<{
  algorithmId: AlgorithmId
}>()

const { tm } = useI18n()

interface AlgorithmContent {
  scenario: string
  explanation: string
  advantages: string[]
  disadvantages: string[]
}

const content = computed<AlgorithmContent>(() => {
  const all = tm('algorithms.content') as Record<string, AlgorithmContent>
  return all[props.algorithmId]!
})
</script>

<template>
  <div class="flex flex-col gap-6 md:px-5">
    <ScenarioCard :scenario="content.scenario" />
    <CalculationResults :results="MOCK_RESULTS" :averages="MOCK_AVERAGES" />
    <ExplanationSection :explanation="content.explanation" />
    <ProsConsCards :advantages="content.advantages" :disadvantages="content.disadvantages" />
    <FormulaSection />
  </div>
</template>
