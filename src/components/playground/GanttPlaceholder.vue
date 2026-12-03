<script setup lang="ts">
import type { TimelineSegment } from '@/types/scheduler'

import { computed } from 'vue'
import { MOCK_TIMELINE, MOCK_TIMELINE_END } from '@/data/mockData'
import { cn } from '@/utils/cn'

const props = defineProps<{
  /** Highlighted segment index, when available. */
  activeIndex?: number
  segments?: TimelineSegment[]
  end?: number
}>()

const items = computed(() => props.segments ?? MOCK_TIMELINE)
const total = computed(() => props.end ?? MOCK_TIMELINE_END)

const ticks = computed(() => Array.from({ length: total.value + 1 }, (_, index) => index))

const palette = [
  'bg-chart-1/70 border-chart-2/60',
  'bg-chart-2/25 border-chart-2/40',
  'bg-muted border-border',
  'bg-chart-3/20 border-chart-3/40',
  'bg-chart-4/15 border-chart-4/35',
]

interface SegmentLayout extends TimelineSegment {
  index: number
  left: number
  width: number
}

const layout = computed<SegmentLayout[]>(() =>
  items.value.map((segment, index) => ({
    ...segment,
    index,
    left: (segment.start / total.value) * 100,
    width: ((segment.end - segment.start) / total.value) * 100,
  })),
)
</script>

<template>
  <div
    class="border-border bg-muted/30 mx-auto flex min-h-24 w-full max-w-4xl flex-col justify-center gap-3 overflow-hidden rounded-xl border border-dashed p-3"
  >
    <div class="relative h-12 w-full">
      <div
        v-for="segment in layout"
        :key="segment.id"
        :style="{ left: `${segment.left}%`, width: `${segment.width}%` }"
        :class="
          cn(
            'border-border/70 absolute inset-y-0 flex min-w-0 items-center justify-center overflow-hidden rounded-md border text-xs font-medium transition-colors',
            palette[segment.index % palette.length],
            props.activeIndex === segment.index && 'ring-primary ring-2',
          )
        "
      >
        <span class="truncate px-1 font-mono">{{ segment.label }}</span>
      </div>
    </div>

    <div class="text-muted-foreground flex justify-between font-mono text-[10px] tabular-nums">
      <span v-for="tick in ticks" :key="tick">{{ tick }}</span>
    </div>
  </div>
</template>
