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
import { buildFcfsChartSteps } from '@/lib/fcfs-chart-steps'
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

const fcfsResult = computed(() =>
  config.algorithmId.value === 'fcfs' && config.isConfigurationValid.value
    ? runFcfs(config.processes.value)
    : null,
)

const chartScenario = computed(() => {
  if (!fcfsResult.value) return { steps: [], infoSteps: [] }
  return buildFcfsChartSteps(config.processes.value, fcfsResult.value)
})

const results = computed(() => fcfsResult.value?.results ?? [])
const averages = computed(
  () =>
    fcfsResult.value?.averages ?? {
      turnaroundTime: 0,
      waitingTime: 0,
      responseTime: 0,
    },
)

const isBusy = computed(() => playback.manager.status.value === 'busy')
const hasChartError = computed(() => playback.loadError.value !== null)

let loadSequence = 0

watch(
  () => [config.algorithmId.value, config.processes.value] as const,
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
      @add-process="config.addProcess"
      @remove-process="config.removeProcess"
      @update-process="config.updateProcess"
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
      @add-process="config.addProcess"
      @remove-process="config.removeProcess"
      @update-process="config.updateProcess"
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
