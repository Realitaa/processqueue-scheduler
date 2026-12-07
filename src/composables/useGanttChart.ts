import { computed, nextTick, onUnmounted, ref } from 'vue'
import type GanttSegmentBlock from '@/components/playground/GanttSegment.vue'
import {
  appendSegment as append,
  createLayout,
  insertSegment as insert,
  splitSegment as split,
  validateMarker,
  validateSegments,
  validateQueueId,
  validateQueueTime,
  queueHeight,
  queueLane,
  queueLeft,
  queueWidth,
  QUEUE_LANE_PITCH,
  segmentColor,
  segmentTextColor,
  segmentLabel,
  formatTime,
} from '@/lib/gantt'
import type {
  GanttChartExpose,
  GanttChartState,
  GanttCommand,
  GanttMarker,
  GanttSegment,
  QueueSlot,
} from '@/types/gantt'
import { animate } from 'animejs'

type Snapshot = ReturnType<typeof makeSnapshot>
function makeSnapshot(
  segments: GanttSegment[],
  pending: GanttSegment[],
  markers: GanttMarker[],
  highlight: string | null,
  reservation: GanttSegment | null,
) {
  const items = [...segments, ...pending, ...(reservation ? [reservation] : [])]
  return {
    segments: items,
    markers,
    highlight,
    ...createLayout(segments, markers, [...pending, ...(reservation ? [reservation] : [])]),
  }
}

function copyState(state: GanttChartState): GanttChartState {
  const segments = validateSegments(state.segments)
  const ids = new Set(segments.map((item) => item.id))
  const pending = state.pending.map((item) => {
    validateQueueId(item.id)
    validateQueueTime(item.startTime)
    if (item.endTime !== item.startTime || ids.has(item.id))
      throw new Error('Pending segments must have unique IDs and zero duration.')
    ids.add(item.id)
    return { ...item }
  })
  const queue = state.queue.map((item) => {
    validateQueueId(item.id)
    validateQueueTime(item.arrivalTime)
    validateQueueTime(item.endTime)
    validateQueueTime(item.positionTime)
    if (
      item.endTime < item.arrivalTime ||
      !Number.isSafeInteger(item.lane) ||
      item.lane < 0 ||
      ids.has(item.id)
    )
      throw new Error('Queue slots need unique IDs, nonnegative lanes, and valid times.')
    if (!item.processId.trim()) throw new Error('Queue segment needs a process ID.')
    ids.add(item.id)
    return { ...item }
  })
  const markers = state.markers.map(validateMarker)
  if (new Set(markers.map((item) => item.id)).size !== markers.length)
    throw new Error('Marker IDs must be unique.')
  return { segments, pending, markers, highlightedId: state.highlightedId, queue }
}

export function useGanttChart(props: {
  animationDuration: number
  queueAnimationDuration: number
  sharedWidth?: number
}) {
  const segments = ref<GanttSegment[]>([])
  const pending = ref<GanttSegment[]>([])
  const markers = ref<GanttMarker[]>([])
  const highlightedId = ref<string | null>(null)
  const slots = ref<QueueSlot[]>([])
  const reservation = ref<GanttSegment | null>(null)
  const root = ref<HTMLElement | null>(null)
  const retainedHeight = ref<number | null>(null)
  const heldQueueHeight = ref<number | null>(null)
  const heldMainTop = ref<number | null>(null)
  const transferId = ref<string | null>(null)
  const queueTrackHeight = computed(() => queueHeight(slots.value))
  const displayedQueueHeight = computed(
    () => heldQueueHeight.value ?? Math.max(queueTrackHeight.value, retainedHeight.value ?? 0),
  )
  const mainTop = computed(() => Math.max(0, queueTrackHeight.value - 80))
  const displayedMainTop = computed(
    () =>
      heldMainTop.value ?? Math.max(mainTop.value, Math.max(0, (retainedHeight.value ?? 0) - 80)),
  )
  const canvasHeight = computed(() => Math.max(displayedMainTop.value, mainTop.value) + 194)
  const layout = computed(() =>
    createLayout(segments.value, markers.value, [
      ...pending.value,
      ...(reservation.value ? [reservation.value] : []),
    ]),
  )
  const canvasWidth = computed(() =>
    Math.max(
      400,
      props.sharedWidth ?? 0,
      layout.value.width + 64,
      ...slots.value.map(
        (slot) => queueLeft(slot, layout.value.at) + queueWidth(slot, layout.value.at) + 32,
      ),
    ),
  )
  const boundaries = computed(() =>
    [
      ...new Set([
        ...segments.value.flatMap((item) => [item.startTime, item.endTime]),
        ...pending.value.map((item) => item.startTime),
      ]),
    ].sort((a, b) => a - b),
  )
  const timeLabels = computed(() =>
    slots.value.filter(
      (slot, index, all) =>
        all.findIndex((item) => item.positionTime === slot.positionTime) === index,
    ),
  )
  const blocks = new Map<string, HTMLElement>()
  const labels = new Map<string, HTMLElement>()
  const blockInstances = new Map<string, InstanceType<typeof GanttSegmentBlock>>()
  function setRef(map: Map<string, HTMLElement>, id: string, element: unknown) {
    if (element instanceof HTMLElement) map.set(id, element)
    else map.delete(id)
  }
  function setBlockRef(id: string, instance: unknown) {
    if (instance) blockInstances.set(id, instance as InstanceType<typeof GanttSegmentBlock>)
    else blockInstances.delete(id)
  }
  const active = new Set<{ cancel(): void; pause(): void; resume(): void }>()
  let paused = false
  let instant = false
  let generation = 0
  let work: Promise<unknown> = Promise.resolve()
  let unmounted = false
  const duration = () =>
    instant
      ? 0
      : Number.isFinite(props.animationDuration)
        ? Math.max(0, props.animationDuration)
        : 0
  const queueDuration = () =>
    instant
      ? 0
      : Number.isFinite(props.queueAnimationDuration)
        ? Math.max(0, props.queueAnimationDuration)
        : 0
  const rowDuration = () => Math.min(duration(), queueDuration())
  function tween(
    element: Element | null | undefined,
    properties: Record<string, number | number[]>,
    milliseconds: number,
  ): Promise<void> {
    if (!element || !milliseconds || !Object.keys(properties).length) return Promise.resolve()
    return new Promise((resolve) => {
      let finished = false
      const finish = () => {
        if (finished) return
        finished = true
        active.delete(control)
        resolve()
      }
      const animation = animate(element, {
        ...properties,
        duration: milliseconds,
        ease: 'inOutCubic',
        onComplete: finish,
      })
      const control = {
        cancel: () => {
          animation.cancel()
          finish()
        },
        pause: () => animation.pause(),
        resume: () => animation.resume(),
      }
      active.add(control)
      if (paused) control.pause()
    })
  }
  function cancelAll() {
    for (const control of active) control.cancel()
    paused = false
  }
  function ensure(token: number) {
    if (token !== generation || unmounted)
      throw new Error('Chart operation cancelled by reset or unmount.')
  }
  function enqueue(action: (token: number) => Promise<void>): Promise<void> {
    const token = generation
    const task = work.then(() => {
      ensure(token)
      return action(token)
    })
    work = task.catch(() => {})
    return task
  }
  const snapshot = () =>
    makeSnapshot(
      segments.value,
      pending.value,
      markers.value,
      highlightedId.value,
      reservation.value,
    )
  const query = (selector: string) => root.value?.querySelector<HTMLElement>(selector)
  function chartTransition(
    before: Snapshot,
    after: Snapshot,
    dropId?: string,
    preserveId?: string,
  ): Promise<void> {
    const jobs: Promise<void>[] = []
    const ms = duration()
    for (const element of root.value?.querySelectorAll<HTMLElement>('[data-segment-id]') ?? []) {
      const id = element.dataset.segmentId!
      const old = before.positions.get(id)
      const current = after.positions.get(id)
      if (!current) continue
      const values: Record<string, number | number[]> = {}
      if (!old && id !== preserveId) {
        if (id === dropId) values.translateY = [-64, 0]
        else values.width = [0, current.width]
        values.opacity = [0, after.highlight && after.highlight !== id ? 0.35 : 1]
      } else if (old) {
        if (old.left !== current.left) values.left = [old.left + 32, current.left + 32]
        if (old.width !== current.width) values.width = [old.width, current.width]
        if (before.highlight !== after.highlight)
          values.opacity = [
            before.highlight && before.highlight !== id ? 0.35 : 1,
            after.highlight && after.highlight !== id ? 0.35 : 1,
          ]
      }
      jobs.push(tween(element, values, ms))
    }
    for (const element of root.value?.querySelectorAll<HTMLElement>('[data-marker-id]') ?? []) {
      const marker = after.markers.find((item) => item.id === element.dataset.markerId)
      if (!marker) continue
      const old = before.markers.find((item) => item.id === marker.id)
      jobs.push(
        tween(
          element,
          !old
            ? { opacity: [0, 1], translateY: [-8, 0] }
            : before.at(old.time) !== after.at(marker.time)
              ? { left: [before.at(old.time) + 32, after.at(marker.time) + 32] }
              : {},
          ms,
        ),
      )
    }
    for (const element of root.value?.querySelectorAll<HTMLElement>('[data-boundary-time]') ?? []) {
      const time = Number(element.dataset.boundaryTime)
      const existed = before.segments.some(
        (item) => item.startTime === time || item.endTime === time,
      )
      jobs.push(
        tween(
          element,
          !existed
            ? { opacity: [0, 1] }
            : before.at(time) !== after.at(time)
              ? { left: [before.at(time) + 32, after.at(time) + 32] }
              : {},
          ms,
        ),
      )
    }
    const oldWidth = Math.max(400, props.sharedWidth ?? 0, before.width + 64)
    const newWidth = Math.max(400, props.sharedWidth ?? 0, after.width + 64)
    if (oldWidth !== newWidth)
      jobs.push(tween(query('[data-gantt-track]'), { width: [oldWidth, newWidth] }, ms))
    return Promise.all(jobs).then(() => {})
  }
  function exitMain(before: Snapshot, state: GanttChartState): Promise<void> {
    const ids = new Set([...state.segments, ...state.pending].map((item) => item.id))
    const markerIds = new Set(state.markers.map((item) => item.id))
    const jobs: Promise<void>[] = []
    for (const element of root.value?.querySelectorAll<HTMLElement>('[data-segment-id]') ?? []) {
      const id = element.dataset.segmentId!
      if (!ids.has(id))
        jobs.push(
          tween(
            element,
            id.includes(':split:')
              ? { width: [before.positions.get(id)?.width ?? 44, 0], opacity: [1, 0] }
              : { translateY: [0, -64], opacity: [1, 0] },
            duration(),
          ),
        )
    }
    for (const element of root.value?.querySelectorAll<HTMLElement>('[data-marker-id]') ?? []) {
      if (!markerIds.has(element.dataset.markerId!))
        jobs.push(tween(element, { opacity: [1, 0] }, duration()))
    }
    return Promise.all(jobs).then(() => {})
  }
  function rowMove(from: number, to: number) {
    return from === to
      ? Promise.resolve()
      : tween(query('[data-main-row]'), { top: [from, to] }, rowDuration())
  }
  function settleHeight(from: number, to: number) {
    return from === to
      ? Promise.resolve()
      : tween(query('[data-queue-layer]'), { height: [from, to] }, rowDuration())
  }
  function shiftQueueAxis(before: Snapshot, after: Snapshot) {
    const jobs: Promise<void>[] = []
    for (const slot of slots.value) {
      const left = queueLeft(slot, before.at),
        nextLeft = queueLeft(slot, after.at)
      const width = queueWidth(slot, before.at),
        nextWidth = queueWidth(slot, after.at)
      const geometry: Record<string, number[]> = {}
      if (left !== nextLeft) {
        geometry.left = [left, nextLeft]
        jobs.push(tween(labels.get(slot.id), { left: [left, nextLeft] }, duration()))
      }
      if (width !== nextWidth) geometry.width = [width, nextWidth]
      jobs.push(tween(blocks.get(slot.id), geometry, duration()))
    }
    return Promise.all(jobs).then(() => {})
  }
  function applyState(state: GanttChartState) {
    const next = validateSegments(state.segments)
    segments.value = next
    pending.value = state.pending.map((item) => ({ ...item }))
    markers.value = state.markers.map(validateMarker)
    highlightedId.value = state.highlightedId
    slots.value = state.queue.map((item) => ({ ...item }))
    reservation.value = null
  }
  async function change(token: number, update: () => void, dropId?: string) {
    const before = snapshot()
    update()
    const after = snapshot()
    await nextTick()
    ensure(token)
    await Promise.all([chartTransition(before, after, dropId), shiftQueueAxis(before, after)])
    ensure(token)
  }
  function execute(command: GanttCommand, token: number) {
    return change(
      token,
      () => {
        switch (command.type) {
          case 'set':
            segments.value = validateSegments(command.segments)
            pending.value = []
            if (
              highlightedId.value &&
              !segments.value.some((item) => item.id === highlightedId.value)
            )
              highlightedId.value = null
            break
          case 'append':
            if (pending.value.length) throw new Error('Expand pending segments before appending.')
            segments.value = append(segments.value, command.segment)
            break
          case 'drop': {
            const item = command.segment
            if (item.endTime !== item.startTime || !Number.isFinite(item.startTime))
              throw new Error(
                'A dropped segment must arrive at a finite time with no executed duration.',
              )
            validateSegments([{ ...item, endTime: item.startTime + 1 }])
            if ([...segments.value, ...pending.value].some((entry) => entry.id === item.id))
              throw new Error('Segment ID already exists.')
            if (
              item.startTime < (segments.value[segments.value.length - 1]?.endTime ?? -Infinity) ||
              pending.value.some((entry) => item.startTime <= entry.startTime)
            )
              throw new Error('Drop at or after the current timeline end.')
            pending.value = [...pending.value, { ...item }]
            break
          }
          case 'expand': {
            const item = pending.value.find((entry) => entry.id === command.segmentId)
            if (
              !item ||
              !Number.isFinite(command.targetEndTime) ||
              command.targetEndTime <= item.startTime
            )
              throw new Error('Expand a pending segment to a later, finite end time.')
            const next = validateSegments([
              ...segments.value,
              { ...item, endTime: command.targetEndTime },
            ])
            if (
              pending.value.some(
                (entry) => entry.id !== item.id && entry.startTime < command.targetEndTime,
              )
            )
              throw new Error('Expansion overlaps another pending segment.')
            pending.value = pending.value.filter((entry) => entry.id !== item.id)
            segments.value = next
            break
          }
          case 'split':
            segments.value = split(segments.value, command.segmentId, command.time)
            break
          case 'insert': {
            if (pending.value.length) throw new Error('Expand pending segments before inserting.')
            const next = insert(segments.value, command.segment)
            const delta = command.segment.endTime - command.segment.startTime
            markers.value = markers.value.map((marker) =>
              marker.time >= command.segment.startTime
                ? { ...marker, time: marker.time + delta }
                : marker,
            )
            segments.value = next
            break
          }
          case 'marker:add':
            if (markers.value.some((item) => item.id === command.marker.id))
              throw new Error('Marker ID already exists.')
            markers.value = [...markers.value, validateMarker(command.marker)]
            break
          case 'marker:remove':
            if (!markers.value.some((item) => item.id === command.markerId))
              throw new Error('Marker not found.')
            markers.value = markers.value.filter((item) => item.id !== command.markerId)
            break
          case 'highlight':
            if (!segments.value.some((item) => item.id === command.segmentId))
              throw new Error('Segment not found.')
            highlightedId.value = command.segmentId
            break
          case 'highlight:clear':
            highlightedId.value = null
        }
      },
      command.type === 'drop' ? command.segment.id : undefined,
    )
  }
  function validDrop(item: GanttSegment) {
    validateQueueId(item.id)
    validateQueueTime(item.startTime)
    validateQueueTime(item.endTime)
    if (item.startTime !== item.endTime)
      throw new Error('A dropped queue segment must be a zero-duration arrival placeholder.')
    if (!item.processId.trim()) throw new Error('Queue segment needs a process ID.')
    if (
      slots.value.some((slot) => slot.id === item.id) ||
      segments.value.some((entry) => entry.id === item.id) ||
      pending.value.some((entry) => entry.id === item.id)
    )
      throw new Error('Queue segment ID already exists.')
  }
  async function queueChange(token: number, update: () => void, animateEntry = false) {
    const before = slots.value.map((item) => ({ ...item }))
    const oldHeight = queueTrackHeight.value
    const oldTop = displayedMainTop.value
    update()
    const target = slots.value.map((item) => ({ ...item }))
    const newHeight = queueTrackHeight.value
    if (newHeight !== oldHeight) {
      // Keep Vue's layout at the previous position until the queue drop and row shift start together.
      heldQueueHeight.value = oldHeight
      heldMainTop.value = oldTop
    }
    await nextTick()
    ensure(token)
    const jobs: Promise<void>[] = []
    for (const slot of target) {
      const old = before.find((item) => item.id === slot.id)
      if (!old) {
        if (animateEntry)
          jobs.push(
            tween(blocks.get(slot.id), { translateY: [-64, 0], opacity: [0, 1] }, queueDuration()),
            tween(labels.get(slot.id), { opacity: [0, 1] }, queueDuration()),
          )
        continue
      }
      const geometry: Record<string, number[]> = {}
      const oldWidth = queueWidth(old, layout.value.at),
        newWidth = queueWidth(slot, layout.value.at)
      const oldLeft = queueLeft(old, layout.value.at),
        newLeft = queueLeft(slot, layout.value.at)
      if (oldWidth !== newWidth) geometry.width = [oldWidth, newWidth]
      if (oldLeft !== newLeft) {
        geometry.left = [oldLeft, newLeft]
        jobs.push(tween(labels.get(slot.id), { left: [oldLeft, newLeft] }, queueDuration()))
      }
      if (old.lane !== slot.lane)
        geometry.bottom = [16 + old.lane * QUEUE_LANE_PITCH, 16 + slot.lane * QUEUE_LANE_PITCH]
      jobs.push(tween(blocks.get(slot.id), geometry, queueDuration()))
    }
    await Promise.all([...jobs, rowMove(oldTop, mainTop.value), settleHeight(oldHeight, newHeight)])
    ensure(token)
    heldQueueHeight.value = null
    heldMainTop.value = null
  }
  const api: GanttChartExpose = {
    captureState: () =>
      copyState({
        segments: segments.value,
        pending: pending.value,
        markers: markers.value,
        highlightedId: highlightedId.value,
        queue: slots.value,
      }),
    restoreState: async (input) => {
      const state = copyState(input)
      generation++
      cancelAll()
      work = Promise.resolve()
      retainedHeight.value = null
      heldQueueHeight.value = null
      heldMainTop.value = null
      transferId.value = null
      applyState(state)
      await nextTick()
    },
    transitionToState: (input) => {
      const state = copyState(input)
      return enqueue(async (token) => {
        const before = snapshot()
        const previousSlots = slots.value.map((slot) => ({ ...slot }))
        const oldTop = displayedMainTop.value
        await Promise.all([
          exitMain(before, state),
          ...previousSlots
            .filter((slot) => !state.queue.some((entry) => entry.id === slot.id))
            .flatMap((slot) => [
              tween(
                blocks.get(slot.id),
                { translateY: [0, -64], opacity: [1, 0] },
                queueDuration(),
              ),
              tween(labels.get(slot.id), { opacity: [1, 0] }, queueDuration()),
            ]),
        ])
        ensure(token)
        const oldHeight = queueTrackHeight.value
        applyState(state)
        const after = snapshot()
        if (queueTrackHeight.value < oldHeight) {
          retainedHeight.value = oldHeight
          heldMainTop.value = oldTop
        }
        await nextTick()
        ensure(token)
        const jobs: Promise<void>[] = [
          chartTransition(before, after),
          rowMove(oldTop, mainTop.value),
          settleHeight(oldHeight, queueTrackHeight.value),
        ]
        for (const slot of slots.value) {
          const old = previousSlots.find((item) => item.id === slot.id)
          if (!old) {
            jobs.push(
              tween(blocks.get(slot.id), { translateY: [64, 0], opacity: [0, 1] }, queueDuration()),
              tween(labels.get(slot.id), { opacity: [0, 1] }, queueDuration()),
            )
            continue
          }
          const values: Record<string, number[]> = {}
          const oldLeft = queueLeft(old, before.at),
            newLeft = queueLeft(slot, after.at)
          const oldWidth = queueWidth(old, before.at),
            newWidth = queueWidth(slot, after.at)
          if (oldLeft !== newLeft) {
            values.left = [oldLeft, newLeft]
            jobs.push(tween(labels.get(slot.id), { left: [oldLeft, newLeft] }, queueDuration()))
          }
          if (oldWidth !== newWidth) values.width = [oldWidth, newWidth]
          if (old.lane !== slot.lane)
            values.bottom = [16 + old.lane * QUEUE_LANE_PITCH, 16 + slot.lane * QUEUE_LANE_PITCH]
          jobs.push(tween(blocks.get(slot.id), values, queueDuration()))
        }
        await Promise.all(jobs)
        ensure(token)
        retainedHeight.value = null
        heldMainTop.value = null
      })
    },
    setSegments: (items) =>
      enqueue((token) =>
        execute({ type: 'set', segments: items.map((item) => ({ ...item })) }, token),
      ),
    dropSegment: (item) =>
      enqueue((token) => execute({ type: 'drop', segment: { ...item } }, token)),
    expandSegment: (id, time) =>
      enqueue((token) => execute({ type: 'expand', segmentId: id, targetEndTime: time }, token)),
    appendSegment: (item) =>
      enqueue((token) => execute({ type: 'append', segment: { ...item } }, token)),
    splitSegment: (id, time) =>
      enqueue((token) => execute({ type: 'split', segmentId: id, time }, token)),
    insertSegment: (item) =>
      enqueue((token) => execute({ type: 'insert', segment: { ...item } }, token)),
    addMarker: (item) =>
      enqueue((token) => execute({ type: 'marker:add', marker: { ...item } }, token)),
    removeMarker: (id) =>
      enqueue((token) => execute({ type: 'marker:remove', markerId: id }, token)),
    highlightSegment: (id) =>
      enqueue((token) => execute({ type: 'highlight', segmentId: id }, token)),
    clearHighlight: () => enqueue((token) => execute({ type: 'highlight:clear' }, token)),
    dropQueuedSegment: (input) => {
      const item = { ...input }
      return enqueue((token) =>
        queueChange(
          token,
          () => {
            validDrop(item)
            slots.value = [
              ...slots.value,
              {
                id: item.id,
                processId: item.processId,
                arrivalTime: item.startTime,
                endTime: item.endTime,
                positionTime: item.startTime,
                lane: queueLane(slots.value, item.startTime, layout.value.at),
              },
            ]
          },
          true,
        ),
      )
    },
    expandQueuedSegment: (id, time) =>
      enqueue((token) =>
        queueChange(token, () => {
          validateQueueId(id)
          validateQueueTime(time)
          const slot = slots.value.find((item) => item.id === id)
          if (!slot) throw new Error('Queue segment not found.')
          if (time <= slot.arrivalTime)
            throw new Error('Expand to a time later than the original arrival.')
          slots.value = slots.value.map((item) =>
            item.id === id ? { ...item, endTime: time } : item,
          )
        }),
      ),
    shiftQueuedSegment: (id, time) =>
      enqueue((token) =>
        queueChange(token, () => {
          validateQueueId(id)
          validateQueueTime(time)
          if (!slots.value.some((item) => item.id === id))
            throw new Error('Queue segment not found.')
          slots.value = slots.value.map((item) =>
            item.id === id ? { ...item, positionTime: time } : item,
          )
        }),
      ),
    lowerQueuedSegment: (id) =>
      enqueue((token) =>
        queueChange(token, () => {
          validateQueueId(id)
          const slot = slots.value.find((item) => item.id === id)
          if (!slot) throw new Error('Queue segment not found.')
          if (!slot.lane) throw new Error('Queue segment is already in the lowest lane (lane 0).')
          const left = queueLeft(slot, layout.value.at),
            right = left + queueWidth(slot, layout.value.at)
          if (
            slots.value.some(
              (item) =>
                item.lane === slot.lane - 1 &&
                left < queueLeft(item, layout.value.at) + queueWidth(item, layout.value.at) &&
                queueLeft(item, layout.value.at) < right,
            )
          )
            throw new Error(
              'Cannot lower queue segment: the lower lane is occupied by an overlapping slot.',
            )
          slots.value = slots.value.map((item) =>
            item.id === id ? { ...item, lane: slot.lane - 1 } : item,
          )
        }),
      ),
    removeQueuedSegment: (id) =>
      enqueue(async (token) => {
        validateQueueId(id)
        if (!slots.value.some((item) => item.id === id)) throw new Error('Queue segment not found.')
        await Promise.all([
          tween(blocks.get(id), { translateY: [0, 64], opacity: [1, 0] }, queueDuration()),
          tween(labels.get(id), { opacity: [1, 0] }, queueDuration()),
        ])
        ensure(token)
        await queueChange(token, () => {
          slots.value = slots.value.filter((item) => item.id !== id)
        })
      }),
    promoteFromQueue: (input) => {
      const item = { ...input }
      return enqueue(async (token) => {
        if (pending.value.length)
          throw new Error('Expand pending main segments before moving a queued segment.')
        const slot = slots.value.find((entry) => entry.id === item.id)
        if (!slot) throw new Error('Queue segment not found.')
        const currentEnd = segments.value[segments.value.length - 1]?.endTime ?? -Infinity
        const isAppend = item.startTime >= currentEnd
        const updated = isAppend ? append(segments.value, item) : insert(segments.value, item)
        const original = api.captureState()
        const before = snapshot()
        const oldTop = displayedMainTop.value
        try {
          if (!isAppend) {
            const delta = item.endTime - item.startTime
            segments.value = updated.filter((entry) => entry.id !== item.id)
            markers.value = markers.value.map((marker) =>
              marker.time >= item.startTime ? { ...marker, time: marker.time + delta } : marker,
            )
            reservation.value = item
            const opened = snapshot()
            await nextTick()
            ensure(token)
            await Promise.all([chartTransition(before, opened), shiftQueueAxis(before, opened)])
            ensure(token)
          }
          const position = createLayout(updated, markers.value).positions.get(item.id)!
          const block = blocks.get(item.id)
          if (!block && root.value) throw new Error('Queue segment block not found.')
          const sourceTop = queueTrackHeight.value - 80 - slot.lane * QUEUE_LANE_PITCH
          transferId.value = item.id
          await nextTick()
          ensure(token)
          const fromLeft = queueLeft(slot, layout.value.at),
            fromWidth = queueWidth(slot, layout.value.at)
          await tween(
            block,
            {
              left: [fromLeft, position.left + 32],
              width: [fromWidth, position.width],
              translateY: [0, oldTop + 68 - sourceTop],
            },
            duration(),
          )
          ensure(token)
          const cleared = snapshot()
          const oldHeight = queueTrackHeight.value
          slots.value = slots.value.filter((entry) => entry.id !== item.id)
          segments.value = updated
          reservation.value = null
          if (queueTrackHeight.value < oldHeight) {
            retainedHeight.value = oldHeight
            heldMainTop.value = oldTop
          }
          transferId.value = null
          const after = snapshot()
          await nextTick()
          ensure(token)
          await Promise.all([
            chartTransition(cleared, after, undefined, item.id),
            rowMove(oldTop, mainTop.value),
            settleHeight(oldHeight, queueTrackHeight.value),
          ])
          ensure(token)
          retainedHeight.value = null
          heldMainTop.value = null
        } catch (error) {
          if (token === generation) {
            cancelAll()
            applyState(original)
            retainedHeight.value = null
            heldMainTop.value = null
            transferId.value = null
          }
          throw error
        }
      })
    },
    demoteToQueue: (id, input) => {
      const state = copyState(input)
      return enqueue(async (token) => {
        const moved = segments.value.find((item) => item.id === id)
        const slot = state.queue.find((item) => item.id === id)
        if (!moved || !slot) throw new Error('Cannot return a missing main segment to the queue.')
        const oldTop = displayedMainTop.value
        const old = snapshot()
        const position = old.positions.get(id)!
        const targetHeight = queueHeight(state.queue)
        const destinationTop = targetHeight - 80 - slot.lane * QUEUE_LANE_PITCH
        const block = [
          ...(root.value?.querySelectorAll<HTMLElement>('[data-segment-id]') ?? []),
        ].find((element) => element.dataset.segmentId === id)
        if (!block && root.value) throw new Error('Main segment to return to queue was not found.')
        await tween(
          block,
          {
            left: [position.left + 32, queueLeft(slot, old.at)],
            width: [position.width, queueWidth(slot, old.at)],
            translateY: [0, destinationTop - (oldTop + 68)],
          },
          duration(),
        )
        ensure(token)
        // Preserve the opened interval until the other main blocks have shifted back.
        heldMainTop.value = oldTop
        segments.value = segments.value.filter((item) => item.id !== id)
        reservation.value = { ...moved }
        slots.value = state.queue.map((item) => ({ ...item }))
        const opened = snapshot()
        await nextTick()
        ensure(token)
        const jobs: Promise<void>[] = []
        for (const entry of slots.value)
          if (entry.id !== id && !old.segments.some((item) => item.id === entry.id))
            jobs.push(
              tween(
                blocks.get(entry.id),
                { translateY: [64, 0], opacity: [0, 1] },
                queueDuration(),
              ),
            )
        await Promise.all(jobs)
        ensure(token)
        applyState(state)
        const after = snapshot()
        await nextTick()
        ensure(token)
        await Promise.all([
          chartTransition(opened, after),
          shiftQueueAxis(opened, after),
          rowMove(oldTop, mainTop.value),
        ])
        ensure(token)
        heldMainTop.value = null
        retainedHeight.value = null
      })
    },
    reset: async () => {
      generation++
      cancelAll()
      work = Promise.resolve()
      segments.value = []
      pending.value = []
      markers.value = []
      highlightedId.value = null
      slots.value = []
      reservation.value = null
      transferId.value = null
      heldMainTop.value = null
      heldQueueHeight.value = null
      retainedHeight.value = null
      await nextTick()
    },
    setInstant: (value: boolean) => {
      instant = value
      if (value) cancelAll()
    },
    pauseAnimations: () => {
      paused = true
      for (const control of active) control.pause()
      for (const block of blockInstances.values()) block.pauseAnimations()
    },
    resumeAnimations: () => {
      paused = false
      for (const control of active) control.resume()
      for (const block of blockInstances.values()) block.resumeAnimations()
    },
  }
  onUnmounted(() => {
    unmounted = true
    generation++
    cancelAll()
    blocks.clear()
    labels.clear()
    blockInstances.clear()
  })
  return {
    api,
    root,
    segments,
    pending,
    markers,
    highlightedId,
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
  }
}
