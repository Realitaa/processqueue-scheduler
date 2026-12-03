<script setup lang="ts">
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import { computed } from 'vue'
import { TooltipProvider } from '@/components/ui/tooltip'
import DesktopLayout from '@/layouts/DesktopLayout.vue'
import MobileLayout from '@/layouts/MobileLayout.vue'
import SettingsDialog from '@/components/settings/SettingsDialog.vue'
import { useSettingsDialog } from '@/composables/useSettingsDialog'

import { useSchedulerConfiguration } from '@/composables/useSchedulerConfiguration'
import { useSimulationPlayback } from '@/composables/useSimulationPlayback'
import { MOCK_TIMELINE } from '@/data/mockData'

const { t } = useI18n()
const breakpoints = useBreakpoints(breakpointsTailwind)
const isMobile = breakpoints.smaller('md')
const settings = useSettingsDialog()

const config = useSchedulerConfiguration()
const playback = useSimulationPlayback()

/** Demo highlight: the segment that contains the current mock step index. */
const activeSegmentIndex = computed(() =>
  Math.min(playback.stepIndex.value, MOCK_TIMELINE.length - 1),
)

function handleReset() {
  config.resetConfiguration()
  playback.reset()
}
</script>

<template>
  <TooltipProvider>
    <MobileLayout
      v-if="isMobile"
      :algorithm-id="config.algorithmId.value"
      :input-mode="config.inputMode.value"
      :process-count="config.processCount.value"
      :processes="config.processes.value"
      :time-quantum="config.timeQuantum.value"
      :can-add-process="config.canAddProcess.value"
      :can-remove-process="config.canRemoveProcess.value"
      :status="playback.status.value"
      :step="playback.currentStep.value"
      :segments="MOCK_TIMELINE"
      :active-segment-index="activeSegmentIndex"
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
      @update:speed="playback.setSpeed"
    />

    <DesktopLayout
      v-else
      :algorithm-id="config.algorithmId.value"
      :input-mode="config.inputMode.value"
      :process-count="config.processCount.value"
      :processes="config.processes.value"
      :time-quantum="config.timeQuantum.value"
      :can-add-process="config.canAddProcess.value"
      :can-remove-process="config.canRemoveProcess.value"
      :status="playback.status.value"
      :step="playback.currentStep.value"
      :segments="MOCK_TIMELINE"
      :active-segment-index="activeSegmentIndex"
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
