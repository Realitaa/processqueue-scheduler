<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { animate } from 'animejs'
import { segmentColor, segmentTextColor, segmentLabel } from '@/lib/gantt'
import type { GanttSegment } from '@/types/gantt'

const props = defineProps<{
  segment: GanttSegment
  left: number
  width: number
  duration: number
}>()
const block = ref<HTMLElement | null>(null)
const label = ref<HTMLElement | null>(null)
let observer: ResizeObserver | undefined
let rotation: ReturnType<typeof animate> | undefined
let vertical = false
let paused = false

onMounted(() => {
  if (!block.value || !label.value) return
  observer = new ResizeObserver(([entry]) => {
    if (!entry || !label.value) return
    const next = entry.contentRect.width < 56
    if (next === vertical) return
    rotation?.cancel()
    rotation = animate(label.value, {
      rotate: [vertical ? -90 : 0, next ? -90 : 0],
      duration: props.duration * 0.45,
      ease: 'inOutCubic',
    })
    if (paused) rotation.pause()
    vertical = next
  })
  observer.observe(block.value)
})

function pauseAnimations() {
  paused = true
  rotation?.pause()
}
function resumeAnimations() {
  paused = false
  rotation?.resume()
}
defineExpose({ pauseAnimations, resumeAnimations })

onUnmounted(() => {
  observer?.disconnect()
  rotation?.cancel()
})
</script>

<template>
  <div
    ref="block"
    :data-segment-id="segment.id"
    class="absolute top-[68px] flex h-16 items-center justify-center overflow-hidden rounded-lg border border-white/20 shadow-sm"
    :style="{
      left: `${left + 32}px`,
      width: `${width}px`,
      backgroundColor: segmentColor(segment.processId),
      color: segmentTextColor(segment.processId),
    }"
    :title="`${segmentLabel(segment.processId)} · ${segment.startTime}–${segment.endTime}`"
  >
    <span
      ref="label"
      class="pointer-events-none whitespace-nowrap text-xs font-bold tracking-wide select-none"
    >
      {{ segmentLabel(segment.processId) }}
    </span>
  </div>
</template>
