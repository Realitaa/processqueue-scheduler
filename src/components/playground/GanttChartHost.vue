<script setup lang="ts">
import type { GanttChartExpose } from '@/types/gantt'
import type { ChartSimulationStep } from '@/types/simulation'
import { computed, ref } from 'vue'
import { useElementSize, useMediaQuery, usePreferredReducedMotion } from '@vueuse/core'
import { createLayout, queueHeight, queueLeft, queueWidth } from '@/lib/gantt'
import { projectSimulation } from '@/lib/simulation-projection'
import GanttChart from './GanttChart.vue'

const props = defineProps<{
  steps: ChartSimulationStep[]
  stepIndex: number
  animationDuration: number
  queueAnimationDuration: number
  hasError?: boolean
}>()

const chart = ref<GanttChartExpose | null>(null)

defineExpose({
  getChart: () => chart.value,
})

const reducedMotion = usePreferredReducedMotion()

const effectiveDuration = computed(() =>
  reducedMotion.value === 'reduce' ? 0 : props.animationDuration,
)
const effectiveQueueDuration = computed(() =>
  reducedMotion.value === 'reduce' ? 0 : props.queueAnimationDuration,
)

const projected = computed(() => projectSimulation(props.steps, props.stepIndex))

const sharedWidth = computed(() => {
  const axis = createLayout(projected.value.segments, [], [...projected.value.pending.values()])
  return Math.max(
    400,
    axis.width + 64,
    ...projected.value.queue.map(
      (slot) => queueLeft(slot, axis.at) + queueWidth(slot, axis.at) + 32,
    ),
  )
})

const container = ref<HTMLElement | null>(null)
const { width: containerWidth } = useElementSize(container)
const isMobile = useMediaQuery('(max-width: 767px)')

const chartHeight = computed(() => {
  const queueH = queueHeight(projected.value.queue)
  return Math.max(0, queueH - 80) + 194
})

const scale = computed(() => {
  if (!isMobile.value || containerWidth.value <= 0) return 1
  return Math.min(1, Math.max(0.45, containerWidth.value / 720))
})

const scaledHeight = computed(() => Math.round(chartHeight.value * scale.value))
</script>

<template>
  <div ref="container" class="w-full">
    <div
      class="w-full overflow-hidden"
      :style="scale < 1 ? { height: `${scaledHeight}px` } : undefined"
    >
      <div
        class="origin-top-left"
        :style="scale < 1 ? { transform: `scale(${scale})`, width: `${100 / scale}%` } : undefined"
      >
        <GanttChart
          ref="chart"
          :shared-width="sharedWidth"
          :has-error="props.hasError"
          :animation-duration="effectiveDuration"
          :queue-animation-duration="effectiveQueueDuration"
        />
      </div>
    </div>
  </div>
</template>
