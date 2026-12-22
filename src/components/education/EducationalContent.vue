<script setup lang="ts">
import type { AlgorithmId, ProcessResult, ProcessRow, SchedulingDecision } from '@/types/scheduler'
import type { LearningCaseId } from '@/data/learningCases'
import type { ComparisonRow } from '@/lib/comparison'
import type { ChartSimulationStep, ScenarioMessage } from '@/types/simulation'
import { useI18n } from 'vue-i18n'
import { computed } from 'vue'
import { EyeOff } from '@lucide/vue'
import AlgorithmComparison from './AlgorithmComparison.vue'
import DecisionPanel from './DecisionPanel.vue'
import LearningCases from './LearningCases.vue'
import LearningGoals from './LearningGoals.vue'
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
  processes: ProcessRow[]
  timeQuantum: number
  /** Latest decision already visible in the chart. */
  decision: SchedulingDecision | null
  comparison: ComparisonRow[]
  activeCaseId: LearningCaseId | null
  confirmCaseLoad: boolean
  /** False while Prediction Mode keeps upcoming answers hidden. */
  revealed: boolean
}>()

const emit = defineEmits<{
  (event: 'seek', index: number): void
  (event: 'loadCase', id: LearningCaseId): void
  (event: 'selectAlgorithm', id: AlgorithmId): void
}>()

const scenarioItems = computed<ScenarioListItem[]>(() =>
  (props.scenarioSteps ?? [])
    .map((step, index) => ({
      index,
      message: step.message ?? null,
      label: typeof step.message?.params?.label === 'string' ? step.message.params.label : null,
    }))
    .filter((item) => props.revealed || item.index < (props.stepIndex ?? 0)),
)

const { t, tm } = useI18n()

interface AlgorithmContent {
  goals: string[]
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
    <DecisionPanel :algorithm-id="props.algorithmId" :decision="props.decision" />
    <LearningCases
      :active-case-id="props.activeCaseId"
      :confirm-replace="props.confirmCaseLoad"
      @load="emit('loadCase', $event)"
    />
    <template v-if="props.revealed">
      <CalculationResults :results="props.results" :averages="props.averages" />
      <AlgorithmComparison
        v-if="props.comparison.length > 0"
        :rows="props.comparison"
        :algorithm-id="props.algorithmId"
        :time-quantum="props.timeQuantum"
        :processes="props.processes"
        @select="emit('selectAlgorithm', $event)"
      />
    </template>
    <section v-else class="flex flex-col gap-2">
      <h2 class="flex items-center gap-2 text-base font-medium">
        <EyeOff class="text-primary size-4" aria-hidden="true" />
        {{ t('prediction.hiddenTitle') }}
      </h2>
      <p class="text-muted-foreground text-sm">{{ t('prediction.hidden') }}</p>
    </section>
    <LearningGoals :goals="content.goals" />
    <ExplanationSection :explanation="content.explanation" />
    <ProsConsCards :advantages="content.advantages" :disadvantages="content.disadvantages" />
    <FormulaSection />
  </div>
</template>
