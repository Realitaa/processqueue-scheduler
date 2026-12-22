<script setup lang="ts">
import type { PlaybackSpeed } from '@/composables/useSimulationPlayback'
import type { ChartSimulationStep, ScenarioMessage } from '@/types/simulation'
import type { GanttChartExpose } from '@/types/gantt'
import type {
  AlgorithmId,
  InputMode,
  ProcessRow,
  SimulationStatus,
  SimulationStep,
  ProcessResult,
} from '@/types/scheduler'
import { ref } from 'vue'
import SidebarPanel from '@/components/layout/SidebarPanel.vue'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import { ScrollArea } from '@/components/ui/scroll-area'
import EducationalContent from '@/components/education/EducationalContent.vue'
import SimulationPlayground from '@/components/playground/SimulationPlayground.vue'

defineProps<{
  algorithmId: AlgorithmId
  inputMode: InputMode
  processCount: number
  processes: ProcessRow[]
  timeQuantum: number
  canAddProcess: boolean
  canRemoveProcess: boolean
  status: SimulationStatus
  step: SimulationStep
  steps: ChartSimulationStep[]
  stepIndex: number
  animationDuration: number
  queueAnimationDuration: number
  hasError?: boolean
  isBusy: boolean
  scenarioMessage: ScenarioMessage | null
  results: ProcessResult[]
  averages: { turnaroundTime: number; waitingTime: number; responseTime: number }
  speed: PlaybackSpeed
  isPlaying: boolean
  canGoPrevious: boolean
  canGoNext: boolean
}>()

const emit = defineEmits<{
  (event: 'update:algorithmId', value: AlgorithmId): void
  (event: 'update:inputMode', value: InputMode): void
  (event: 'update:processCount', value: number): void
  (event: 'update:timeQuantum', value: number): void
  (event: 'randomizeProcesses'): void
  (event: 'addProcess'): void
  (event: 'removeProcess', id: string): void
  (event: 'updateProcess', id: string, patch: Partial<Omit<ProcessRow, 'id' | 'label'>>): void
  (event: 'importProcesses', rows: ProcessRow[]): void
  (event: 'openSettings'): void
  (event: 'toggle'): void
  (event: 'reset'): void
  (event: 'previous'): void
  (event: 'next'): void
  (event: 'seek', index: number): void
  (event: 'update:speed', value: PlaybackSpeed): void
}>()

const playgroundRef = ref<InstanceType<typeof SimulationPlayground> | null>(null)

function getChartFromPlayground(): GanttChartExpose | null {
  return playgroundRef.value?.getChart() ?? null
}

defineExpose({ getChart: getChartFromPlayground })

const SIDEBAR_MIN = 280
const SIDEBAR_MAX = 520
const SIDEBAR_DEFAULT = 384
</script>

<template>
  <div class="bg-background flex h-dvh w-full overflow-hidden">
    <ResizablePanelGroup direction="horizontal" class="h-full">
      <ResizablePanel class="min-w-0">
        <ResizablePanelGroup direction="vertical" class="h-full">
          <ResizablePanel :default-size="55" :min-size="5" :max-size="95" class="min-h-0">
            <div class="h-full min-h-0 pt-4">
              <SimulationPlayground
                ref="playgroundRef"
                class="h-full min-h-0"
                :status="status"
                :step="step"
                :steps="steps"
                :step-index="stepIndex"
                :animation-duration="animationDuration"
                :queue-animation-duration="queueAnimationDuration"
                :has-error="hasError"
                :is-busy="isBusy"
                :speed="speed"
                :is-playing="isPlaying"
                :can-go-previous="canGoPrevious"
                :can-go-next="canGoNext"
                @toggle="emit('toggle')"
                @reset="emit('reset')"
                @previous="emit('previous')"
                @next="emit('next')"
                @update:speed="emit('update:speed', $event)"
              />
            </div>
          </ResizablePanel>

          <ResizableHandle with-handle />

          <ResizablePanel :default-size="45" class="min-h-0">
            <ScrollArea class="h-full">
              <div class="mx-2 px-4 pt-5 pb-12">
                <EducationalContent
                  :algorithm-id="algorithmId"
                  :results="results"
                  :averages="averages"
                  :scenario-message="scenarioMessage"
                  :scenario-steps="steps"
                  :step-index="stepIndex"
                  :is-busy="isBusy"
                  @seek="emit('seek', $event)"
                />
              </div>
            </ScrollArea>
          </ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>

      <ResizableHandle with-handle />

      <ResizablePanel
        :default-size="SIDEBAR_DEFAULT"
        :min-size="SIDEBAR_MIN"
        :max-size="SIDEBAR_MAX"
        size-unit="px"
        class="min-w-0"
      >
        <SidebarPanel
          :algorithm-id="algorithmId"
          :input-mode="inputMode"
          :process-count="processCount"
          :processes="processes"
          :time-quantum="timeQuantum"
          :can-add-process="canAddProcess"
          :can-remove-process="canRemoveProcess"
          @update:algorithm-id="emit('update:algorithmId', $event)"
          @update:input-mode="emit('update:inputMode', $event)"
          @update:process-count="emit('update:processCount', $event)"
          @update:time-quantum="emit('update:timeQuantum', $event)"
          @randomize-processes="emit('randomizeProcesses')"
          @add-process="emit('addProcess')"
          @remove-process="emit('removeProcess', $event)"
          @update-process="
            (id: string, patch: Partial<Omit<ProcessRow, 'id' | 'label'>>) =>
              emit('updateProcess', id, patch)
          "
          @import-processes="emit('importProcesses', $event)"
          @open-settings="emit('openSettings')"
        />
      </ResizablePanel>
    </ResizablePanelGroup>
  </div>
</template>
