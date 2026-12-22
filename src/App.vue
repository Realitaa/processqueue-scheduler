<script setup lang="ts">
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import { computed, nextTick, ref, watch } from 'vue'
import { TooltipProvider } from '@/components/ui/tooltip'
import DesktopLayout from '@/layouts/DesktopLayout.vue'
import MobileLayout from '@/layouts/MobileLayout.vue'
import SettingsDialog from '@/components/settings/SettingsDialog.vue'
import { useSettingsDialog } from '@/composables/useSettingsDialog'

import { useSchedulerConfiguration } from '@/composables/useSchedulerConfiguration'
import { useSimulationPlayback } from '@/composables/useSimulationPlayback'
import { usePredictionMode } from '@/composables/usePredictionMode'
import { usePersistence } from '@/composables/usePersistence'
import { detectInitialLocale } from '@/locales/i18n'
import type { LocaleCode } from '@/locales'
import { runSchedule } from '@/algorithms'
import { findMatchingCase, getLearningCase, type LearningCaseId } from '@/data/learningCases'
import { buildChartScenario, type ChartScenario } from '@/lib/chart-scenario'
import { compareAlgorithms } from '@/lib/comparison'
import { buildDecisionPoints, latestDecision } from '@/lib/prediction'
import type { GanttChartExpose } from '@/types/gantt'

const { t, locale } = useI18n()
const breakpoints = useBreakpoints(breakpointsTailwind)
const isMobile = breakpoints.smaller('lg')
const settings = useSettingsDialog()

const config = useSchedulerConfiguration()

const layoutRef = ref<
  InstanceType<typeof DesktopLayout> | InstanceType<typeof MobileLayout> | null
>(null)

const playback = useSimulationPlayback(
  () => layoutRef.value?.getChart() ?? null,
  (index): boolean => prediction.shouldStop(index),
)

const scheduleResult = computed(() =>
  config.isConfigurationValid.value
    ? runSchedule(config.algorithmId.value, config.processes.value, config.timeQuantum.value)
    : null,
)

const chartScenario = computed<ChartScenario>(() =>
  scheduleResult.value
    ? buildChartScenario(
        config.algorithmId.value,
        config.processes.value,
        scheduleResult.value,
        config.timeQuantum.value,
      )
    : { steps: [], infoSteps: [] },
)

const decisionPoints = computed(() =>
  scheduleResult.value
    ? buildDecisionPoints(
        scheduleResult.value.decisions,
        scheduleResult.value.timeline,
        chartScenario.value.steps,
        chartScenario.value.infoSteps,
      )
    : [],
)

const prediction = usePredictionMode(decisionPoints, playback.stepIndex, playback.stepCount)

const visibleDecision = computed(() =>
  latestDecision(decisionPoints.value, playback.stepIndex.value),
)

const comparison = computed(() =>
  config.isConfigurationValid.value
    ? compareAlgorithms(config.processes.value, config.timeQuantum.value)
    : [],
)

const activeCaseId = computed(() => findMatchingCase(config.processes.value)?.id ?? null)
const confirmCaseLoad = computed(
  () => config.inputMode.value === 'interactive' && activeCaseId.value === null,
)

function loadCase(id: LearningCaseId) {
  const item = getLearningCase(id)
  config.setAlgorithm(item.algorithmId)
  config.replaceProcesses(item.processes)
  if (item.timeQuantum) config.setTimeQuantum(item.timeQuantum)
  if (item.startsPrediction) prediction.setEnabled(true)
  // Reloading the case that is already open changes no input, so rewind here.
  playback.reset()
}

function togglePrediction(enabled: boolean) {
  prediction.setEnabled(enabled)
  playback.reset()
}

function resumeWhenReady() {
  if (!prediction.isBlocked.value) playback.play()
}

function skipPrediction() {
  prediction.skip()
  resumeWhenReady()
}

function continuePrediction() {
  prediction.dismissFeedback()
  resumeWhenReady()
}

function restartPrediction() {
  prediction.clear()
  playback.reset()
}

const results = computed(() => scheduleResult.value?.results ?? [])
const averages = computed(
  () =>
    scheduleResult.value?.averages ?? {
      turnaroundTime: 0,
      waitingTime: 0,
      responseTime: 0,
    },
)

const isBusy = computed(() => playback.manager.status.value === 'busy')
const hasChartError = computed(() => playback.loadError.value !== null)

const persistence = usePersistence()
const saved = persistence.read()

if (saved.algorithmId) config.setAlgorithm(saved.algorithmId)
if (saved.inputMode) config.setInputMode(saved.inputMode)
if (saved.processes) config.replaceProcesses(saved.processes)
if (saved.timeQuantum) config.setTimeQuantum(saved.timeQuantum)
if (saved.speed) playback.setSpeed(saved.speed)
if (saved.locale) locale.value = saved.locale
if (saved.predictionEnabled) prediction.setEnabled(true)

// Prediction answers are not saved, so a run with the mode on starts over.
let restoreStep = saved.predictionEnabled ? 0 : (saved.stepIndex ?? 0)

persistence.persist(() =>
  playback.manager.status.value === 'busy'
    ? null
    : {
        algorithmId: config.algorithmId.value,
        inputMode: config.inputMode.value,
        processes: config.processes.value,
        timeQuantum: config.timeQuantum.value,
        stepIndex: playback.stepIndex.value,
        speed: playback.speed.value,
        locale: locale.value as LocaleCode,
        predictionEnabled: prediction.view.value.enabled,
      },
)

let loadSequence = 0

watch(
  () => [config.algorithmId.value, config.processes.value, config.timeQuantum.value] as const,
  async () => {
    const sequence = ++loadSequence
    await nextTick()
    if (sequence !== loadSequence) return
    const startIndex = restoreStep
    restoreStep = 0
    await playback.loadScenario(
      chartScenario.value.steps,
      chartScenario.value.infoSteps,
      startIndex,
    )
    persistence.start()
  },
  { deep: true, immediate: true },
)

async function handleReset() {
  config.resetConfiguration()
  prediction.setEnabled(false)
  playback.setSpeed(1)
  locale.value = detectInitialLocale()
  persistence.clear()
  await nextTick()
  playback.loadScenario(chartScenario.value.steps, chartScenario.value.infoSteps)
}

function getChart(): GanttChartExpose | null {
  return layoutRef.value?.getChart() ?? null
}

void getChart
</script>

<template>
  <TooltipProvider>
    <MobileLayout
      v-if="isMobile"
      ref="layoutRef"
      :algorithm-id="config.algorithmId.value"
      :input-mode="config.inputMode.value"
      :process-count="config.processCount.value"
      :processes="config.processes.value"
      :time-quantum="config.timeQuantum.value"
      :can-add-process="config.canAddProcess.value"
      :can-remove-process="config.canRemoveProcess.value"
      :status="playback.status.value"
      :step="playback.currentStep.value"
      :steps="chartScenario.steps"
      :step-index="playback.stepIndex.value"
      :animation-duration="playback.animationDuration.value"
      :queue-animation-duration="playback.queueAnimationDuration.value"
      :has-error="hasChartError"
      :is-busy="isBusy"
      :scenario-message="playback.scenarioMessage.value"
      :results="results"
      :averages="averages"
      :speed="playback.speed.value"
      :is-playing="playback.isPlaying.value"
      :can-go-previous="playback.canGoPrevious.value"
      :can-go-next="playback.canGoNext.value"
      :prediction="prediction.view.value"
      :decision="visibleDecision"
      :comparison="comparison"
      :active-case-id="activeCaseId"
      :confirm-case-load="confirmCaseLoad"
      @load-case="loadCase"
      @toggle-prediction="togglePrediction"
      @answer-prediction="prediction.answer"
      @skip-prediction="skipPrediction"
      @continue-prediction="continuePrediction"
      @restart-prediction="restartPrediction"
      @update:algorithm-id="config.setAlgorithm"
      @update:input-mode="config.setInputMode"
      @update:process-count="config.setProcessCount"
      @update:time-quantum="config.setTimeQuantum"
      @randomize-processes="config.randomizeProcesses"
      @add-process="config.addProcess"
      @remove-process="config.removeProcess"
      @update-process="config.updateProcess"
      @import-processes="config.replaceProcesses"
      @open-settings="settings.open"
      @toggle="playback.togglePlayback"
      @reset="playback.reset"
      @previous="playback.previous"
      @next="playback.next"
      @seek="playback.seekTo"
      @update:speed="playback.setSpeed"
    />

    <DesktopLayout
      v-else
      ref="layoutRef"
      :algorithm-id="config.algorithmId.value"
      :input-mode="config.inputMode.value"
      :process-count="config.processCount.value"
      :processes="config.processes.value"
      :time-quantum="config.timeQuantum.value"
      :can-add-process="config.canAddProcess.value"
      :can-remove-process="config.canRemoveProcess.value"
      :status="playback.status.value"
      :step="playback.currentStep.value"
      :steps="chartScenario.steps"
      :step-index="playback.stepIndex.value"
      :animation-duration="playback.animationDuration.value"
      :queue-animation-duration="playback.queueAnimationDuration.value"
      :has-error="hasChartError"
      :is-busy="isBusy"
      :scenario-message="playback.scenarioMessage.value"
      :results="results"
      :averages="averages"
      :speed="playback.speed.value"
      :is-playing="playback.isPlaying.value"
      :can-go-previous="playback.canGoPrevious.value"
      :can-go-next="playback.canGoNext.value"
      :prediction="prediction.view.value"
      :decision="visibleDecision"
      :comparison="comparison"
      :active-case-id="activeCaseId"
      :confirm-case-load="confirmCaseLoad"
      @load-case="loadCase"
      @toggle-prediction="togglePrediction"
      @answer-prediction="prediction.answer"
      @skip-prediction="skipPrediction"
      @continue-prediction="continuePrediction"
      @restart-prediction="restartPrediction"
      @update:algorithm-id="config.setAlgorithm"
      @update:input-mode="config.setInputMode"
      @update:process-count="config.setProcessCount"
      @update:time-quantum="config.setTimeQuantum"
      @randomize-processes="config.randomizeProcesses"
      @add-process="config.addProcess"
      @remove-process="config.removeProcess"
      @update-process="config.updateProcess"
      @import-processes="config.replaceProcesses"
      @open-settings="settings.open"
      @toggle="playback.togglePlayback"
      @reset="playback.reset"
      @previous="playback.previous"
      @next="playback.next"
      @seek="playback.seekTo"
      @update:speed="playback.setSpeed"
    />

    <SettingsDialog
      :open="settings.isOpen.value"
      @update:open="settings.setOpen"
      @reset="handleReset"
    />

    <p class="sr-only">{{ t('app.name') }}</p>
  </TooltipProvider>
</template>
