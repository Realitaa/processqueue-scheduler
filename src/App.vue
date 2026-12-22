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
import { runFcfs } from '@/algorithms/fcfs'
import { runHrn } from '@/algorithms/hrn'
import { runPriorityNonpreemptive } from '@/algorithms/priority-nonpreemptive'
import { runPriorityPreemptive } from '@/algorithms/priority-preemptive'
import { runSjfNonpreemptive } from '@/algorithms/sjf-nonpreemptive'
import { runSjfPreemptive } from '@/algorithms/sjf-preemptive'
import { runRoundRobin } from '@/algorithms/round-robin'
import { buildFcfsChartSteps } from '@/lib/fcfs-chart-steps'
import { buildHrnChartSteps } from '@/lib/hrn-chart-steps'
import { buildPriorityNonpreemptiveChartSteps } from '@/lib/priority-nonpreemptive-chart-steps'
import { buildPriorityPreemptiveChartSteps } from '@/lib/priority-preemptive-chart-steps'
import { buildSjfNonpreemptiveChartSteps } from '@/lib/sjf-nonpreemptive-chart-steps'
import { buildSjfPreemptiveChartSteps } from '@/lib/sjf-preemptive-chart-steps'
import { buildRoundRobinChartSteps } from '@/lib/round-robin-chart-steps'
import type { GanttChartExpose } from '@/types/gantt'

const { t } = useI18n()
const breakpoints = useBreakpoints(breakpointsTailwind)
const isMobile = breakpoints.smaller('lg')
const settings = useSettingsDialog()

const config = useSchedulerConfiguration()

const layoutRef = ref<
  InstanceType<typeof DesktopLayout> | InstanceType<typeof MobileLayout> | null
>(null)

const playback = useSimulationPlayback(() => layoutRef.value?.getChart() ?? null)

const scheduleResult = computed(() => {
  if (!config.isConfigurationValid.value) return null
  switch (config.algorithmId.value) {
    case 'fcfs':
      return runFcfs(config.processes.value)
    case 'sjf-nonpreemptive':
      return runSjfNonpreemptive(config.processes.value)
    case 'sjf-preemptive':
      return runSjfPreemptive(config.processes.value)
    case 'priority-nonpreemptive':
      return runPriorityNonpreemptive(config.processes.value)
    case 'priority-preemptive':
      return runPriorityPreemptive(config.processes.value)
    case 'hrn':
      return runHrn(config.processes.value)
    case 'round-robin':
      return runRoundRobin(config.processes.value, config.timeQuantum.value)
    default:
      return null
  }
})

const chartScenario = computed(() => {
  const result = scheduleResult.value
  if (!result) return { steps: [], infoSteps: [] }
  switch (config.algorithmId.value) {
    case 'fcfs':
      return buildFcfsChartSteps(config.processes.value, result)
    case 'sjf-nonpreemptive':
      return buildSjfNonpreemptiveChartSteps(config.processes.value, result)
    case 'sjf-preemptive':
      return buildSjfPreemptiveChartSteps(
        config.processes.value,
        result as ReturnType<typeof runSjfPreemptive>,
      )
    case 'priority-nonpreemptive':
      return buildPriorityNonpreemptiveChartSteps(config.processes.value, result)
    case 'priority-preemptive':
      return buildPriorityPreemptiveChartSteps(
        config.processes.value,
        result as ReturnType<typeof runPriorityPreemptive>,
      )
    case 'hrn':
      return buildHrnChartSteps(config.processes.value, result)
    case 'round-robin':
      return buildRoundRobinChartSteps(
        config.processes.value,
        result as ReturnType<typeof runRoundRobin>,
        config.timeQuantum.value,
      )
    default:
      return { steps: [], infoSteps: [] }
  }
})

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

let loadSequence = 0

watch(
  () => [config.algorithmId.value, config.processes.value, config.timeQuantum.value] as const,
  async () => {
    const sequence = ++loadSequence
    await nextTick()
    if (sequence !== loadSequence) return
    playback.loadScenario(chartScenario.value.steps, chartScenario.value.infoSteps)
  },
  { deep: true, immediate: true },
)

async function handleReset() {
  config.resetConfiguration()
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
