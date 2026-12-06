<script setup lang="ts">
import type { AlgorithmId, ProcessResult } from '@/types/scheduler'
import type { ScenarioMessage } from '@/types/simulation'
import { useI18n } from 'vue-i18n'
import { computed } from 'vue'
import CalculationResults from './CalculationResults.vue'
import ExplanationSection from './ExplanationSection.vue'
import FormulaSection from './FormulaSection.vue'
import ProsConsCards from './ProsConsCards.vue'
import ScenarioCard from './ScenarioCard.vue'

const props = defineProps<{
  algorithmId: AlgorithmId
  results: ProcessResult[]
  averages: { turnaroundTime: number; waitingTime: number; responseTime: number }
  scenarioMessage?: ScenarioMessage | null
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
    <ScenarioCard :scenario="content.scenario" :scenario-message="props.scenarioMessage" />
    <CalculationResults :results="props.results" :averages="props.averages" />
    <ExplanationSection :explanation="content.explanation" />
    <ProsConsCards :advantages="content.advantages" :disadvantages="content.disadvantages" />
    <FormulaSection />
  </div>
</template>
