import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import GanttChart from '@/components/playground/GanttChart.vue'
import type { GanttChartExpose } from '@/types/gantt'
import { useAlgorithmManager } from '@/composables/useAlgorithmManager'
import { effectScope } from 'vue'
import { i18n } from '@/locales/i18n'

beforeAll(() => {
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
    unobserve() {}
  }
})

function fixture() {
  const wrapper = mount(GanttChart, {
    props: { animationDuration: 0, queueAnimationDuration: 0 },
    global: { plugins: [i18n] },
  })
  const chart = wrapper.vm as unknown as GanttChartExpose
  const block = (id: string) => wrapper.get(`[data-queue-id="${id}"][data-queue-lane]`)
  return { wrapper, chart, block }
}

const item = (id: string, processId: string, startTime: number, endTime = startTime) => ({
  id,
  processId,
  startTime,
  endTime,
})

describe('unified GanttChart public API', () => {
  it('stacks overlapping arrivals in one canvas with a 4px gap above main, sharing the compressed time axis', async () => {
    const { wrapper, chart, block } = fixture()
    await chart.dropSegment(item('main', 'P1', 0))
    await chart.expandSegment('main', 5)
    await chart.dropQueuedSegment(item('first', 'P2', 2))
    await chart.expandQueuedSegment('first', 4)
    await chart.dropQueuedSegment(item('second', 'P3', 2))
    expect(wrapper.findAll('[data-combined-chart]')).toHaveLength(1)
    expect(wrapper.findAll('[data-gantt-track]')).toHaveLength(1)
    expect(wrapper.findAll('[data-slot="scroll-area"]')).toHaveLength(1)
    expect(wrapper.findAll('[data-slot="scroll-area-viewport"]')).toHaveLength(1)
    expect(wrapper.findAll('.overflow-x-auto')).toHaveLength(0)
    expect(wrapper.get('[data-gantt-track]').find('[data-segment-id="main"]').exists()).toBe(true)
    expect(block('first').attributes('data-queue-lane')).toBe('0')
    expect(block('second').attributes('data-queue-lane')).toBe('1')
    expect(wrapper.findAll('[data-queue-time]')).toHaveLength(1)
    expect(block('first').attributes('style')).toContain('left: 116px')
    expect(block('first').attributes('style')).toContain('width: 84px')
    expect(block('first').attributes('style')).toContain('bottom: 16px')
    expect(block('second').attributes('style')).toContain('bottom: 84px')
    expect(wrapper.get('[data-main-row]').attributes('style')).toContain('top: 116px')
    expect(wrapper.get('[data-gantt-track]').attributes('style')).toContain('height: 310px')
    // Lowest block top is queue height 196 minus bottom 16 and block height 64.

    expect(116 + 68 - (196 - 16)).toBe(4)
    wrapper.unmount()
  })

  it('moves the shared row and queue layer during arrival rather than jolting after the drop', async () => {
    const { wrapper, chart, block } = fixture()
    await chart.setSegments([item('main', 'P1', 0, 5)])
    await wrapper.setProps({ animationDuration: 240, queueAnimationDuration: 240 })
    const arrival = chart.dropQueuedSegment(item('first', 'P2', 2))
    const row = wrapper.get('[data-main-row]').element as HTMLElement
    const layer = wrapper.get('[data-queue-layer]').element as HTMLElement
    await vi.waitFor(() => {
      const opacity = Number((block('first').element as HTMLElement).style.opacity)
      expect(opacity).toBeGreaterThan(0)
      expect(opacity).toBeLessThan(1)
      expect(Number.parseFloat(row.style.top)).toBeGreaterThan(0)
      expect(Number.parseFloat(row.style.top)).toBeLessThan(48)
      expect(Number.parseFloat(layer.style.height)).toBeGreaterThan(60)
      expect(Number.parseFloat(layer.style.height)).toBeLessThan(128)
    })
    await arrival
    expect(row.style.top).toBe('48px')
    expect(layer.style.height).toBe('128px')
    wrapper.unmount()
  })

  it('preserves arrival and lane when shifted, rejects occupied lowering, and reverses queue edits via unified snapshots', async () => {
    const { wrapper, chart, block } = fixture()
    await chart.dropQueuedSegment(item('base', 'P1', 1))
    const initial = chart.captureState()
    await chart.dropQueuedSegment(item('upper', 'P2', 1.5))
    const stacked = chart.captureState()
    await chart.expandQueuedSegment('upper', 4)
    const expanded = chart.captureState()
    await chart.shiftQueuedSegment('upper', 5)
    expect(block('upper').attributes('data-queue-lane')).toBe('1')
    expect(
      wrapper.get('[data-queue-id="upper"][data-queue-time]').attributes('data-queue-arrival-time'),
    ).toBe('1.5')
    expect(
      wrapper.get('[data-queue-id="upper"][data-queue-time]').attributes('data-queue-time'),
    ).toBe('5')
    await chart.dropQueuedSegment(item('blocker', 'P3', 5.5))
    await expect(chart.lowerQueuedSegment('upper')).rejects.toThrow('lower lane is occupied')
    await chart.removeQueuedSegment('blocker')
    await chart.lowerQueuedSegment('upper')
    expect(block('upper').attributes('data-queue-lane')).toBe('0')
    await chart.transitionToState(expanded)
    expect(block('upper').attributes('data-queue-lane')).toBe('1')
    expect(block('upper').attributes('style')).toContain('width: 105px')
    await chart.transitionToState(stacked)
    expect(block('upper').attributes('style')).toContain('width: 44px')
    await chart.transitionToState(initial)
    expect(wrapper.find('[data-queue-id="upper"]').exists()).toBe(false)
    expect(chart.captureState()).toEqual(initial)
    expect(stacked.queue).toHaveLength(2)
    wrapper.unmount()
  })

  it('rejects invalid queue edits without changing the unified snapshot', async () => {
    const { wrapper, chart } = fixture()
    await expect(chart.dropQueuedSegment(item('bad', 'P1', 0, 1))).rejects.toThrow('zero-duration')
    await chart.dropQueuedSegment(item('q', 'P2', 0))
    const state = chart.captureState()
    await expect(chart.dropQueuedSegment(item('q', 'P1', 1))).rejects.toThrow('already exists')
    await expect(chart.expandQueuedSegment('q', 0)).rejects.toThrow('later')
    await expect(chart.shiftQueuedSegment('q', Number.NaN)).rejects.toThrow('finite')
    await expect(chart.removeQueuedSegment('missing')).rejects.toThrow('not found')
    expect(chart.captureState()).toEqual(state)
    wrapper.unmount()
  })

  it('opens the split interval before moving the same queued block to main without an extra drop', async () => {
    const { wrapper, chart, block } = fixture()
    await chart.setSegments([item('p1', 'P1', 0, 5)])
    await chart.dropQueuedSegment(item('p2', 'P2', 2))
    await chart.expandQueuedSegment('p2', 4)
    await expect(chart.promoteFromQueue(item('p2', 'P2', 2, 4))).rejects.toThrow('boundary')
    expect(wrapper.find('[data-queue-id="p2"][data-queue-lane]').exists()).toBe(true)
    await chart.splitSegment('p1', 2)
    const source = block('p2').element
    await wrapper.setProps({ animationDuration: 90 })
    const promotion = chart.promoteFromQueue(item('p2', 'P2', 2, 4))
    await nextTick()
    expect(wrapper.find('[data-segment-id="p2"]').exists()).toBe(false)
    expect(block('p2').element).toBe(source)
    await vi.waitFor(() =>
      expect(wrapper.get('[data-segment-id="p1:split:1"]').attributes('style')).toContain(
        'left: 200px',
      ),
    )
    expect(block('p2').element).toBe(source)
    expect(wrapper.find('[data-segment-id="p2"]').exists()).toBe(false)
    await promotion
    expect(wrapper.find('[data-queue-id="p2"][data-queue-lane]').exists()).toBe(false)
    expect(wrapper.findAll('[data-segment-id="p2"]')).toHaveLength(1)
    expect(wrapper.get('[data-segment-id="p2"]').attributes('title')).toContain('2–4')
    expect(wrapper.get('[data-segment-id="p1:split:1"]').attributes('title')).toContain('4–7')
    expect(source.isConnected).toBe(false)
    expect(wrapper.get('[data-main-row]').attributes('style')).toContain('top: 0px')
    expect(wrapper.get('[data-gantt-track]').attributes('style')).toContain('height: 194px')
    wrapper.unmount()
  })

  it('holds the queued source while an animated handoff is paused, then resumes and demotes to its prior snapshot', async () => {
    const { wrapper, chart, block } = fixture()
    await chart.setSegments([item('p1', 'P1', 0, 5)])
    await chart.dropQueuedSegment(item('p2', 'P2', 5))
    await chart.expandQueuedSegment('p2', 7)
    const before = chart.captureState()
    const source = block('p2').element
    await wrapper.setProps({ animationDuration: 120, queueAnimationDuration: 0 })
    const moving = chart.promoteFromQueue(item('p2', 'P2', 5, 7))
    await nextTick()
    await nextTick()
    chart.pauseAnimations()
    expect(block('p2').element).toBe(source)
    expect(wrapper.find('[data-segment-id="p2"]').exists()).toBe(false)
    chart.resumeAnimations()
    await moving
    expect(wrapper.findAll('[data-segment-id="p2"]')).toHaveLength(1)
    await wrapper.setProps({ animationDuration: 0 })
    await chart.demoteToQueue('p2', before)
    expect(chart.captureState()).toEqual(before)
    expect(wrapper.find('[data-segment-id="p2"]').exists()).toBe(false)
    expect(block('p2').attributes('style')).toContain('width: 84px')
    wrapper.unmount()
  })

  it('steps backward through promotion, split, expansion and arrival using one chart', async () => {
    const { wrapper, chart } = fixture()
    const scope = effectScope()
    const manager = scope.run(() => useAlgorithmManager(() => chart))!
    manager.load([
      {
        id: 'arrival',
        title: 'P1 arrives',
        actions: [{ type: 'gantt:drop-segment', segment: item('p1', 'P1', 0) }],
      },
      {
        id: 'run',
        title: 'P1 runs',
        actions: [{ type: 'gantt:expand-segment', id: 'p1', targetEndTime: 5 }],
      },
      {
        id: 'wait',
        title: 'P2 arrives',
        actions: [{ type: 'queue:drop-segment', segment: item('p2', 'P2', 2) }],
      },
      {
        id: 'burst',
        title: 'P2 waits',
        actions: [{ type: 'queue:expand-segment', id: 'p2', targetEndTime: 4 }],
      },
      {
        id: 'split',
        title: 'Split P1',
        actions: [{ type: 'gantt:split-segment', segmentId: 'p1', time: 2 }],
      },
      {
        id: 'promote',
        title: 'Move P2',
        actions: [{ type: 'gantt:promote-from-queue', segment: item('p2', 'P2', 2, 4) }],
      },
    ])
    await manager.play()
    expect(manager.stepIndex.value).toBe(6)
    expect(wrapper.find('[data-segment-id="p2"]').exists()).toBe(true)
    await manager.previous()
    expect(manager.stepIndex.value).toBe(5)
    expect(wrapper.find('[data-segment-id="p2"]').exists()).toBe(false)
    expect(wrapper.get('[data-queue-id="p2"][data-queue-lane]').attributes('style')).toContain(
      'width: 84px',
    )
    await manager.previous()
    expect(wrapper.find('[data-segment-id="p1:split:1"]').exists()).toBe(false)
    await manager.seek(3)
    expect(wrapper.get('[data-queue-id="p2"][data-queue-lane]').attributes('style')).toContain(
      'width: 44px',
    )
    await manager.previous()
    expect(wrapper.find('[data-queue-lane]').exists()).toBe(false)
    await manager.previous()
    expect(wrapper.get('[data-segment-id="p1"]').attributes('style')).toContain('width: 44px')
    await manager.previous()
    expect(wrapper.find('[data-segment-id="p1"]').exists()).toBe(false)
    await manager.seek(6)
    expect(wrapper.find('[data-segment-id="p2"]').exists()).toBe(true)
    scope.stop()
    wrapper.unmount()
  })

  it('shows logo empty state, ready text normally and error text when hasError', async () => {
    const { wrapper } = fixture()
    const empty = wrapper.get('[data-chart-empty-state]')
    expect(empty.find('img').exists()).toBe(true)
    expect(empty.text()).toContain('Playground Ready')
    await wrapper.setProps({ hasError: true })
    expect(wrapper.get('[data-chart-empty-state]').text()).toContain(
      'Playground Error, Check your input',
    )
    wrapper.unmount()
  })

  it('cancels queued operations on reset and leaves the chart usable', async () => {
    const { wrapper, chart } = fixture()
    const pending = chart.dropQueuedSegment(item('one', 'P1', 0))
    await chart.reset()
    await expect(pending).rejects.toThrow('cancelled')
    expect(wrapper.find('[data-queue-id]').exists()).toBe(false)
    await chart.dropSegment(item('main', 'P1', 0))
    expect(wrapper.get('[data-segment-id="main"]').attributes('style')).toContain('width: 44px')
    await chart.expandSegment('main', 5)
    expect(wrapper.get('[data-segment-id="main"]').attributes('style')).toContain('width: 210px')
    await chart.reset()
    expect(wrapper.find('[data-segment-id]').exists()).toBe(false)
    wrapper.unmount()
  })

  it('executes queue:set-slots with explicit lanes, reverses and seeks instantly', async () => {
    const { wrapper, chart, block } = fixture()
    const scope = effectScope()
    const manager = scope.run(() => useAlgorithmManager(() => chart))!
    const slot = (id: string, processId: string, arrival: number, end: number, lane: number) => ({
      id,
      processId,
      arrivalTime: arrival,
      endTime: end,
      positionTime: arrival,
      lane,
    })
    manager.load([
      {
        id: 'arrive',
        actions: [
          { type: 'queue:drop-segment', segment: item('p2', 'P2', 1) },
          { type: 'queue:drop-segment', segment: item('p3', 'P3', 2) },
          { type: 'queue:drop-segment', segment: item('p4', 'P4', 3) },
        ],
      },
      {
        id: 'reorder',
        actions: [
          {
            type: 'queue:set-slots',
            // Caller order: p3 front (lane 0), p2 demoted (lane 1), p4 lane 0.
            slots: [
              slot('p3', 'P3', 2, 4, 0),
              slot('p2', 'P2', 1, 3, 1),
              slot('p4', 'P4', 3, 5, 0),
            ],
          },
        ],
      },
    ])
    await manager.play()
    expect(block('p3').attributes('data-queue-lane')).toBe('0')
    expect(block('p2').attributes('data-queue-lane')).toBe('1')
    expect(block('p4').attributes('data-queue-lane')).toBe('0')
    expect(chart.captureState().queue.map(({ id, lane }) => [id, lane])).toEqual([
      ['p3', 0],
      ['p2', 1],
      ['p4', 0],
    ])
    // Reverse: arrival order (p2 lane 0, p3 lane 1, p4 lane 2) restored.
    await manager.previous()
    expect(manager.stepIndex.value).toBe(1)
    expect(block('p2').attributes('data-queue-lane')).toBe('0')
    expect(block('p3').attributes('data-queue-lane')).toBe('1')
    // Instant seek forward rebuilds explicit order without animation replay.
    await manager.seek(2)
    expect(block('p3').attributes('data-queue-lane')).toBe('0')
    expect(block('p2').attributes('data-queue-lane')).toBe('1')
    scope.stop()
    wrapper.unmount()
  })
})
