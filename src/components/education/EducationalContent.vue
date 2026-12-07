<script setup lang="ts">
import type { AlgorithmId, ProcessResult } from '@/types/scheduler'
import type { ChartSimulationStep, ScenarioMessage } from '@/types/simulation'
import { useI18n } from 'vue-i18n'
import { computed } from 'vue'
import CalculationResults from './CalculationResults.vue'
import ExplanationSection from './ExplanationSection.vue'
import FormulaSection from './FormulaSection.vue'
import ProsConsCards from './ProsConsCards.vue'
import ScenarioCard from './ScenarioCard.vue'
import type { ScenarioListItem } from './ScenarioCard.vue'

const props = defineProps<{
  algorithmId: AlgorithmId
  results: ProcessResult[]
  averages: { turnaroundTime: number; waitingTime: number; responseTime: number }
  scenarioMessage?: ScenarioMessage | null
  /** Chart beats backing the scenario list dialog. */
  scenarioSteps?: ChartSimulationStep[]
  stepIndex?: number
  isBusy?: boolean
}>()

const emit = defineEmits<{
  (event: 'seek', index: number): void
}>()

const scenarioItems = computed<ScenarioListItem[]>(() =>
  (props.scenarioSteps ?? []).map((step, index) => ({
    index,
    message: step.message ?? null,
    label: typeof step.message?.params?.label === 'string' ? step.message.params.label : null,
  })),
)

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
  <div class="flex flex-col gap-6 lg:px-5">
    <ScenarioCard
      :scenario="content.scenario"
      :scenario-message="props.scenarioMessage"
      :items="scenarioItems"
      :step-index="props.stepIndex ?? 0"
      :total-steps="props.scenarioSteps?.length ?? 0"
      :is-busy="props.isBusy"
      @seek="emit('seek', $event)"
    />
    <CalculationResults :results="props.results" :averages="props.averages" />
    <ExplanationSection :explanation="content.explanation" />
    <ProsConsCards :advantages="content.advantages" :disadvantages="content.disadvantages" />
    <FormulaSection />
  </div>
</template>
