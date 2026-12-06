<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import GanttSegmentBlock from './GanttSegment.vue'
import GanttMarkerPin from './GanttMarker.vue'
import { useGanttChart } from '@/composables/useGanttChart'

const props = withDefaults(
  defineProps<{
    animationDuration?: number
    queueAnimationDuration?: number
    sharedWidth?: number
  }>(),
  { animationDuration: 1000, queueAnimationDuration: 450 },
)
const {
  api,
  root,
  segments,
  pending,
  markers,
  slots,
  transferId,
  layout,
  boundaries,
  timeLabels,
  queueTrackHeight,
  displayedQueueHeight,
  displayedMainTop,
  canvasHeight,
  canvasWidth,
  setRef,
  blocks,
  labels,
  setBlockRef,
  queueLeft,
  queueWidth,
  QUEUE_LANE_PITCH,
  segmentColor,
  segmentTextColor,
  segmentLabel,
  formatTime,
} = useGanttChart(props)
defineExpose(api)

const { t } = useI18n()
</script>

<template>
  <div
    ref="root"
    data-combined-chart
    class="w-full overflow-x-auto rounded-xl border border-border bg-card"
    :aria-label="t('playground.chartTitle')"
  >
    <div
      data-gantt-track
      class="relative min-w-[400px]"
      :style="{ width: `${canvasWidth}px`, height: `${canvasHeight}px` }"
    >
      <div
        data-queue-layer
        class="absolute inset-x-0 top-0"
        :style="{ height: `${displayedQueueHeight}px` }"
      >
        <div
          v-if="slots.length"
          class="absolute top-9 right-8 left-8 border-b border-dashed border-border"
        />
        <div
          v-for="slot in timeLabels"
          :key="`time:${slot.id}`"
          :ref="(element) => setRef(labels, slot.id, element)"
          :data-queue-id="slot.id"
          :data-queue-time="slot.positionTime"
          :data-queue-arrival-time="slot.arrivalTime"
          class="absolute top-1 flex -translate-x-1/2 flex-col items-center text-[11px] font-medium text-muted-foreground"
          :style="{ left: `${queueLeft(slot, layout.at)}px` }"
        >
          <span>{{ formatTime(slot.positionTime) }}</span
          ><span class="mt-1 h-2 w-px bg-border" />
        </div>
        <div
          v-for="slot in slots"
          :key="slot.id"
          :ref="(element) => setRef(blocks, slot.id, element)"
          :data-queue-id="slot.id"
          :data-queue-lane="slot.lane"
          class="absolute flex h-16 items-center justify-center overflow-hidden rounded-lg border border-white/20 shadow-sm"
          :style="{
            left: `${queueLeft(slot, layout.at)}px`,
            bottom: transferId === slot.id ? 'auto' : `${16 + slot.lane * QUEUE_LANE_PITCH}px`,
            top:
              transferId === slot.id
                ? `${queueTrackHeight - 80 - slot.lane * QUEUE_LANE_PITCH}px`
                : undefined,
            width: `${queueWidth(slot, layout.at)}px`,
            backgroundColor: segmentColor(slot.processId),
            color: segmentTextColor(slot.processId),
          }"
          :title="`${segmentLabel(slot.processId)} · ${t('playground.arrival')} ${formatTime(slot.arrivalTime)}`"
        >
          <span
            class="pointer-events-none whitespace-nowrap px-2 text-xs font-bold tracking-wide select-none"
          >
            {{ segmentLabel(slot.processId) }}
          </span>
        </div>
      </div>
      <div
        data-main-row
        class="absolute inset-x-0 h-[194px]"
        :style="{ top: `${displayedMainTop}px` }"
      >
        <div
          v-if="!segments.length && !pending.length && !markers.length && !slots.length"
          class="flex h-full items-center justify-center gap-2 text-center"
        >
          <span class="text-sm font-medium text-foreground">{{ t('playground.chartReady') }}</span>
        </div>
        <template v-else>
          <div class="absolute right-8 bottom-[54px] left-8 border-b border-dashed border-border" />
          <GanttSegmentBlock
            v-for="segment in [...segments, ...pending]"
            :key="segment.id"
            :ref="(instance) => setBlockRef(segment.id, instance)"
            :segment="segment"
            :left="layout.positions.get(segment.id)!.left"
            :width="layout.positions.get(segment.id)!.width"
            :duration="animationDuration"
          />
          <GanttMarkerPin
            v-for="marker in markers"
            :key="marker.id"
            :marker="marker"
            :left="layout.at(marker.time)"
          />
          <div
            v-for="time in boundaries"
            :key="time"
            :data-boundary-time="time"
            class="absolute top-[145px] flex -translate-x-1/2 flex-col items-center gap-1 text-[11px] font-medium text-muted-foreground"
            :style="{ left: `${layout.at(time) + 32}px` }"
          >
            <span class="h-2 w-px bg-border" />{{ formatTime(time) }}
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
