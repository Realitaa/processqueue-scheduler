<script setup lang="ts">
import type { GanttMarker } from '@/types/gantt'
import { formatTime } from '@/lib/gantt'

defineProps<{ marker: GanttMarker; left: number }>()
</script>

<template>
  <div
    :data-marker-id="marker.id"
    class="absolute top-2 flex -translate-x-1/2 flex-col items-center whitespace-nowrap"
    :style="{ left: `${left + 32}px` }"
    :title="`${marker.type} at ${formatTime(marker.time)}`"
  >
    <div
      class="rounded-md border border-primary/30 bg-card px-2 py-1 text-[11px] font-semibold text-foreground shadow-sm"
    >
      {{ marker.label || marker.type }}
      <span class="text-muted-foreground">· {{ formatTime(marker.time) }}</span>
    </div>
    <div class="h-[35px] w-px bg-foreground/40" />
    <div class="size-1.5 rounded-full bg-foreground" />
  </div>
</template>
