<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
import { useElementSize } from '@vueuse/core'
import logoUrl from '@/assets/logo.svg'
import GanttSegmentBlock from './GanttSegment.vue'
import GanttMarkerPin from './GanttMarker.vue'
import { useGanttChart } from '@/composables/useGanttChart'
import { ScrollArea } from '@/components/ui/scroll-area'

const props = withDefaults(
  defineProps<{
    animationDuration?: number
    queueAnimationDuration?: number
    sharedWidth?: number
    hasError?: boolean
  }>(),
  { animationDuration: 1000, queueAnimationDuration: 450, hasError: false },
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

const focusCenterX = computed<number | null>(() => {
  let bestCenter: number | null = null
  let bestTime = -Infinity

  for (const segment of [...segments.value, ...pending.value]) {
    const position = layout.value.positions.get(segment.id)
    if (!position) continue
    if (segment.startTime >= bestTime) {
      bestTime = segment.startTime
      bestCenter = position.left + 32 + position.width / 2
    }
  }

  for (const slot of slots.value) {
    if (slot.positionTime > bestTime) {
      bestTime = slot.positionTime
      bestCenter = queueLeft(slot, layout.value.at) + queueWidth(slot, layout.value.at) / 2
    }
  }

  return bestCenter
})

// Smooth centering: a frame-by-frame follow toward the target scroll offset.
// Retargeting always continues from the current position, so mid-flight layout
// changes (promotion, expansion) never restart an easing curve and never snap.
let scrollFrame: number | null = null
let scrollTarget: number | null = null
let lastScrollTime = 0

function stopScrollFollow() {
  scrollTarget = null
  if (scrollFrame !== null) {
    cancelAnimationFrame(scrollFrame)
    scrollFrame = null
  }
}

function stepScrollFollow(timestamp: number) {
  scrollFrame = null
  const viewport = getViewport()
  if (!viewport || scrollTarget === null) return
  const dt = lastScrollTime === 0 ? 16 : Math.min(64, Math.max(1, timestamp - lastScrollTime))
  lastScrollTime = timestamp
  const current = viewport.scrollLeft
  const delta = scrollTarget - current
  if (Math.abs(delta) < 0.5) {
    viewport.scrollLeft = scrollTarget
    scrollTarget = null
    lastScrollTime = 0
    return
  }
  // ~180ms time constant: reaches the target smoothly in roughly one step duration.
  const factor = 1 - Math.exp(-dt / 180)
  viewport.scrollLeft = current + delta * factor
  scrollFrame = requestAnimationFrame(stepScrollFollow)
}

function getViewport(): HTMLElement | null {
  return root.value?.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]') ?? null
}

watch(focusCenterX, (center) => {
  const viewport = getViewport()
  if (center === null || !viewport || viewport.clientWidth === 0) return
  const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth)
  const target = Math.min(maxScroll, Math.max(0, center - viewport.clientWidth / 2))
  if (props.animationDuration === 0) {
    stopScrollFollow()
    viewport.scrollLeft = target
    return
  }
  if (Math.abs(viewport.scrollLeft - target) < 4 && scrollTarget === null) return
  scrollTarget = target
  if (scrollFrame === null) {
    lastScrollTime = 0
    scrollFrame = requestAnimationFrame(stepScrollFollow)
  }
})

// Themed scrollbar only when the track actually overflows; otherwise Reka
// would still paint an always-visible bar under a fitting chart.
const { width: rootWidth } = useElementSize(root)
const hasOverflow = computed(() => rootWidth.value > 0 && canvasWidth.value > rootWidth.value)

onMounted(() => {
  const element = root.value
  if (!element) return
  // Let the user take over scrolling without fighting the follow animation.
  element.addEventListener('pointerdown', stopScrollFollow, { passive: true })
  element.addEventListener('wheel', stopScrollFollow, { passive: true })
})
onBeforeUnmount(stopScrollFollow)
</script>

<template>
  <div
    ref="root"
    class="relative w-full"
    data-combined-chart
    :aria-label="t('playground.chartTitle')"
  >
    <ScrollArea
      type="always"
      scrollbar-orientation="horizontal"
      :class="['w-full', !hasOverflow && '[&_[data-slot=scroll-area-scrollbar]]:hidden']"
      :style="{ height: `${canvasHeight}px` }"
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
            class="absolute top-9 right-8 left-8 border-b border-dashed border-primary/30"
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
            ><span class="mt-1 h-2 w-px bg-primary/40" />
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
            v-if="segments.length || pending.length || markers.length"
            class="absolute right-8 bottom-[54px] left-8 border-b border-dashed border-primary/30"
          />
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
            <span class="h-2 w-px bg-primary/40" />{{ formatTime(time) }}
          </div>
        </div>
      </div>
    </ScrollArea>

    <div
      v-if="!segments.length && !pending.length && !markers.length && !slots.length"
      data-chart-empty-state
      class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 text-center"
    >
      <img :src="logoUrl" alt="" aria-hidden="true" class="size-16 object-contain" />
      <p
        class="text-sm font-medium"
        :class="props.hasError ? 'text-destructive' : 'text-muted-foreground'"
        :role="props.hasError ? 'alert' : undefined"
      >
        {{ props.hasError ? t('playground.chartErrorState') : t('playground.chartReady') }}
      </p>
    </div>
  </div>
</template>
