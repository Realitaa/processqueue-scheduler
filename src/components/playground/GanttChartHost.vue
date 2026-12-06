<script setup lang="ts">
import type { GanttChartExpose } from '@/types/gantt'
import type { ChartSimulationStep } from '@/types/simulation'
import { computed, ref } from 'vue'
import { usePreferredReducedMotion } from '@vueuse/core'
import { createLayout, queueLeft, queueWidth } from '@/lib/gantt'
import { projectSimulation } from '@/lib/simulation-projection'
import GanttChart from './GanttChart.vue'

const props = defineProps<{
  steps: ChartSimulationStep[]
  stepIndex: number
  animationDuration: number
  queueAnimationDuration: number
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
</script>

<template>
  <GanttChart
    ref="chart"
    :shared-width="sharedWidth"
    :animation-duration="effectiveDuration"
    :queue-animation-duration="effectiveQueueDuration"
  />
</template>
