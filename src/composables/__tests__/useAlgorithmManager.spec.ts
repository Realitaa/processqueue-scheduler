import { effectScope } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useAlgorithmManager } from '../useAlgorithmManager'
import type { GanttChartExpose } from '@/types/gantt'
import type { ChartSimulationStep } from '@/types/simulation'

function fixture() {
  const events: string[] = []
  const chart = {
    captureState: vi.fn<() => ReturnType<GanttChartExpose['captureState']>>(() => ({
      segments: [],
      pending: [],
      markers: [],
      highlightedId: null,
      queue: [],
    })),
    restoreState: vi.fn<(state: Parameters<GanttChartExpose['restoreState']>[0]) => Promise<void>>(
      async () => {
        events.push('restore')
      },
    ),
    transitionToState: vi.fn<
      (state: Parameters<GanttChartExpose['transitionToState']>[0]) => Promise<void>
    >(async () => {
      events.push('restore')
    }),
    demoteToQueue: vi.fn<
      (id: string, state: Parameters<GanttChartExpose['demoteToQueue']>[1]) => Promise<void>
    >(async () => {
      events.push('demote')
    }),
    reset: vi.fn<() => Promise<void>>(async () => {
      events.push('reset')
    }),
    dropSegment: vi.fn<(segment: Parameters<GanttChartExpose['dropSegment']>[0]) => Promise<void>>(
      async (segment) => {
        events.push(`drop:${segment.id}`)
      },
    ),
    expandSegment: vi.fn<(id: string, end: number) => Promise<void>>(async (id, end) => {
      events.push(`expand:${id}:${end}`)
    }),
    splitSegment: vi.fn<(id: string, time: number) => Promise<void>>(async (id, time) => {
      events.push(`split:${id}:${time}`)
    }),
    insertSegment: vi.fn<
      (segment: Parameters<GanttChartExpose['insertSegment']>[0]) => Promise<void>
    >(async (segment) => {
      events.push(`insert:${segment.id}`)
    }),
    setSegments: vi.fn<(segments: Parameters<GanttChartExpose['setSegments']>[0]) => Promise<void>>(
      async (segments) => {
        events.push(`set:${segments.map((s) => s.id).join(',')}`)
      },
    ),
    addMarker: vi.fn<(marker: Parameters<GanttChartExpose['addMarker']>[0]) => Promise<void>>(
      async (marker) => {
        events.push(`add:${marker.id}`)
      },
    ),
    removeMarker: vi.fn<(id: string) => Promise<void>>(async (id) => {
      events.push(`remove:${id}`)
    }),
    highlightSegment: vi.fn<(id: string) => Promise<void>>(async (id) => {
      events.push(`highlight:${id}`)
    }),
    clearHighlight: vi.fn<() => Promise<void>>(async () => {
      events.push('clear')
    }),
    dropQueuedSegment: vi.fn<
      (segment: Parameters<GanttChartExpose['dropQueuedSegment']>[0]) => Promise<void>
    >(async (entry) => {
      events.push(`queue-drop:${entry.id}`)
    }),
    expandQueuedSegment: vi.fn<(id: string, time: number) => Promise<void>>(async (id, time) => {
      events.push(`queue-expand:${id}:${time}`)
    }),
    shiftQueuedSegment: vi.fn<(id: string, time: number) => Promise<void>>(async (id, time) => {
      events.push(`queue-shift:${id}:${time}`)
    }),
    lowerQueuedSegment: vi.fn<(id: string) => Promise<void>>(async (id) => {
      events.push(`queue-lower:${id}`)
    }),
    removeQueuedSegment: vi.fn<(id: string) => Promise<void>>(async (id) => {
      events.push(`queue-remove:${id}`)
    }),
    promoteFromQueue: vi.fn<
      (segment: Parameters<GanttChartExpose['promoteFromQueue']>[0]) => Promise<void>
    >(async (entry) => {
      events.push(`promote:${entry.id}`)
    }),
    pauseAnimations: vi.fn<() => void>(() => {
      events.push('pause')
    }),
    setInstant: vi.fn<(instant: boolean) => void>((instant) => {
      events.push(`instant:${instant}`)
    }),
    resumeAnimations: vi.fn<() => void>(() => {
      events.push('resume')
    }),
  } as unknown as GanttChartExpose
  const scope = effectScope()
  const manager = scope.run(() => useAlgorithmManager(() => chart))!
  return { chart, events, manager, scope }
}

const segment = { id: 'p1', processId: 'P1', startTime: 0, endTime: 0 }

afterEach(() => {
  vi.useRealTimers()
})

describe('useAlgorithmManager', () => {
  it('executes actions in order and owns the explanation', async () => {
    const { events, manager, scope } = fixture()
    const sourceSegment = { ...segment }
    const input: ChartSimulationStep[] = [
      {
        id: 'one',
        title: 'Start',
        description: 'Initial',
        actions: [
          { type: 'gantt:drop-segment', segment: sourceSegment },
          { type: 'gantt:expand-segment', id: 'p1', targetEndTime: 2 },
          { type: 'gantt:split-segment', segmentId: 'p1', time: 1 },
          {
            type: 'gantt:insert-segment',
            segment: { ...segment, id: 'p2', startTime: 2, endTime: 3 },
          },
          { type: 'gantt:set-segments', segments: [{ ...segment, endTime: 2 }] },
          { type: 'gantt:add-marker', marker: { id: 'm', time: 1, type: 'arrival' } },
          { type: 'gantt:highlight', segmentId: 'p1' },
          { type: 'text:update', title: 'Updated', content: 'Explained' },
          { type: 'gantt:clear-highlight' },
          { type: 'gantt:remove-marker', markerId: 'm' },
          { type: 'custom:example', payload: 42 },
        ],
      },
    ]
    manager.registerHandler('custom:example', async (action) => {
      events.push(`custom:${action.payload}`)
    })
    manager.load(input)
    input[0]!.actions[0] = { type: 'delay', duration: 100 }
    sourceSegment.id = 'changed'
    await manager.play()
    expect(events).toEqual([
      'reset',
      'instant:true',
      'instant:false',
      'drop:p1',
      'expand:p1:2',
      'split:p1:1',
      'insert:p2',
      'set:p1',
      'add:m',
      'highlight:p1',
      'clear',
      'remove:m',
      'custom:42',
    ])
    expect(manager.stepIndex.value).toBe(1)
    expect(manager.title.value).toBe('Updated')
    expect(manager.description.value).toBe('Explained')
    expect(manager.status.value).toBe('idle')
    scope.stop()
  })

  it('reconstructs the chart and text when seeking backward and forward without delays', async () => {
    const { events, manager, scope } = fixture()
    manager.load([
      {
        id: 'a',
        title: 'A',
        description: 'first',
        actions: [
          { type: 'gantt:drop-segment', segment: { ...segment, id: 'a' } },
          { type: 'delay', duration: 100000 },
          { type: 'text:update', content: 'after delay' },
        ],
      },
      {
        id: 'b',
        title: 'B',
        description: 'second',
        actions: [{ type: 'gantt:highlight', segmentId: 'a' }],
      },
    ])
    await manager.seek(2)
    expect(events).toEqual(['reset', 'instant:true', 'drop:a', 'highlight:a', 'instant:false'])
    expect(manager.stepIndex.value).toBe(2)
    expect(manager.title.value).toBe('B')
    await manager.previous()
    expect(manager.stepIndex.value).toBe(1)
    expect(manager.title.value).toBe('A')
    expect(manager.description.value).toBe('after delay')
    expect(events).toEqual([
      'reset',
      'instant:true',
      'drop:a',
      'highlight:a',
      'instant:false',
      'restore',
    ])
    const dropsBeforeNext = events.filter((event) => event === 'drop:a').length
    await manager.next()
    expect(events.filter((event) => event === 'drop:a')).toHaveLength(dropsBeforeNext)
    expect(manager.stepIndex.value).toBe(2)
    await manager.reset()
    expect(manager.stepIndex.value).toBe(0)
    expect(manager.title.value).toBe('')
    expect(manager.description.value).toBe('')
    scope.stop()
  })

  it('freezes a delay and chart animation until resumed', async () => {
    vi.useFakeTimers()
    const { chart, manager, scope } = fixture()
    manager.load([
      {
        id: 'a',
        actions: [
          { type: 'delay', duration: 100 },
          { type: 'gantt:highlight', segmentId: 'p1' },
        ],
      },
    ])
    const playing = manager.play()
    await vi.advanceTimersByTimeAsync(30)
    manager.pause()
    expect(manager.status.value).toBe('paused')
    await vi.advanceTimersByTimeAsync(500)
    expect(chart.highlightSegment).not.toHaveBeenCalled()
    expect(manager.stepIndex.value).toBe(0)
    const resumed = manager.resume()
    expect(chart.pauseAnimations).toHaveBeenCalledOnce()
    expect(chart.resumeAnimations).toHaveBeenCalledOnce()
    await vi.advanceTimersByTimeAsync(69)
    expect(chart.highlightSegment).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    await Promise.all([playing, resumed])
    expect(chart.highlightSegment).toHaveBeenCalledOnce()
    expect(manager.stepIndex.value).toBe(1)
    scope.stop()
  })

  it('cancels paused playback and restores only the preceding completed step', async () => {
    vi.useFakeTimers()
    const { chart, events, manager, scope } = fixture()
    manager.load([
      {
        id: 'arrival',
        title: 'Arrived',
        actions: [{ type: 'gantt:drop-segment', segment: { ...segment } }],
      },
      {
        id: 'waiting',
        title: 'Waiting',
        actions: [
          { type: 'delay', duration: 1000 },
          { type: 'gantt:highlight', segmentId: 'p1' },
        ],
      },
    ])
    await manager.next()
    const playing = manager.play()
    await vi.advanceTimersByTimeAsync(10)
    manager.pause()
    await Promise.all([manager.previous(), playing])
    expect(manager.stepIndex.value).toBe(0)
    expect(manager.title.value).toBe('')
    expect(chart.highlightSegment).not.toHaveBeenCalled()
    expect(chart.reset).toHaveBeenCalledTimes(1)
    expect(events.filter((event) => event === 'drop:p1')).toHaveLength(1)
    await manager.next()
    expect(manager.stepIndex.value).toBe(1)
    expect(events.filter((event) => event === 'drop:p1')).toHaveLength(2)
    scope.stop()
  })

  it('cancels an in-flight chart operation on reset without running later actions', async () => {
    const { chart, manager, scope } = fixture()
    let rejectAnimation!: (error: Error) => void
    chart.dropSegment = vi.fn<() => Promise<void>>(
      () =>
        new Promise<void>((_resolve, reject) => {
          rejectAnimation = reject
        }),
    )
    chart.reset = vi.fn<() => Promise<void>>(async () => {
      rejectAnimation?.(new Error('Chart operation cancelled by reset.'))
    })
    manager.load([
      {
        id: 'a',
        title: 'Started',
        actions: [
          { type: 'gantt:drop-segment', segment: { ...segment } },
          { type: 'gantt:highlight', segmentId: 'p1' },
        ],
      },
    ])
    const playing = manager.play()
    await vi.waitFor(() => expect(chart.dropSegment).toHaveBeenCalledOnce())
    const resetting = manager.reset()
    await Promise.all([playing, resetting])
    expect(chart.highlightSegment).not.toHaveBeenCalled()
    expect(manager.status.value).toBe('idle')
    expect(manager.stepIndex.value).toBe(0)
    expect(manager.title.value).toBe('')
    scope.stop()
  })

  it('lets the latest rapid seek win without replaying stale actions', async () => {
    const { events, manager, scope } = fixture()
    manager.load([
      { id: 'a', title: 'A', actions: [{ type: 'gantt:drop-segment', segment: { ...segment } }] },
      { id: 'b', title: 'B', actions: [{ type: 'gantt:highlight', segmentId: 'p1' }] },
    ])
    const first = manager.seek(1)
    const latest = manager.seek(2)
    await Promise.all([first, latest])
    expect(events).toEqual(['reset', 'instant:true', 'drop:p1', 'highlight:p1', 'instant:false'])
    expect(manager.stepIndex.value).toBe(2)
    expect(manager.title.value).toBe('B')
    expect(manager.status.value).toBe('idle')
    scope.stop()
  })

  it('can queue additional steps before playback without executing them', async () => {
    const { events, manager, scope } = fixture()
    manager.load([])
    await manager.reset()
    manager.appendSteps([
      { id: 'arrival', actions: [{ type: 'gantt:drop-segment', segment: { ...segment } }] },
    ])
    manager.appendSteps([
      { id: 'execution', actions: [{ type: 'gantt:expand-segment', id: 'p1', targetEndTime: 4 }] },
    ])
    expect(manager.stepIndex.value).toBe(0)
    expect(manager.steps.value).toHaveLength(2)
    expect(events).not.toContain('drop:p1')
    await manager.next()
    expect(events).toContain('drop:p1')
    expect(events).not.toContain('expand:p1:4')
    await manager.next()
    expect(events).toContain('expand:p1:4')
    scope.stop()
  })

  it('orchestrates queued actions and promotion through the one chart and reverses its unified snapshot', async () => {
    const { chart, events, manager, scope } = fixture()
    manager.load([
      {
        id: 'queue-arrives',
        actions: [
          { type: 'queue:drop-segment', segment: { ...segment, id: 'queued' } },
          { type: 'queue:expand-segment', id: 'queued', targetEndTime: 2 },
        ],
      },
      {
        id: 'queue-moves',
        actions: [
          { type: 'queue:shift-segment', id: 'queued', targetTime: 5 },
          { type: 'queue:lower-segment', id: 'queued' },
        ],
      },
      {
        id: 'promote',
        actions: [
          { type: 'gantt:promote-from-queue', segment: { ...segment, id: 'queued', endTime: 2 } },
        ],
      },
      { id: 'remove', actions: [{ type: 'queue:remove-segment', id: 'queued' }] },
    ])
    await manager.next()
    expect(events).toEqual([
      'reset',
      'instant:true',
      'instant:false',
      'queue-drop:queued',
      'queue-expand:queued:2',
    ])
    await manager.next()
    expect(events.slice(-2)).toEqual(['queue-shift:queued:5', 'queue-lower:queued'])
    await manager.next()
    expect(chart.promoteFromQueue).toHaveBeenCalledWith({ ...segment, id: 'queued', endTime: 2 })
    await manager.next()
    expect(chart.removeQueuedSegment).toHaveBeenCalledWith('queued')
    await manager.previous()
    expect(events[events.length - 1]).toBe('restore')
    expect(chart.transitionToState).toHaveBeenCalledWith(expect.objectContaining({ queue: [] }))
    await manager.reset()
    expect(chart.reset).toHaveBeenCalledTimes(2)
    scope.stop()
  })

  it('rejects duplicate IDs and invalid navigation without discarding loaded steps', async () => {
    const { manager, scope } = fixture()
    manager.load([{ id: 'a', actions: [] }])
    expect(() =>
      manager.load([
        { id: 'a', actions: [] },
        { id: 'a', actions: [] },
      ]),
    ).toThrow('unique')
    await expect(manager.seek(2)).rejects.toThrow(RangeError)
    expect(manager.steps.value).toHaveLength(1)
    scope.stop()
  })

  it('rebuilds from scratch when seeking without a snapshot', async () => {
    const { events, manager, scope } = fixture()
    manager.load([
      { id: 'a', actions: [{ type: 'gantt:drop-segment', segment: { ...segment, id: 'a' } }] },
      { id: 'b', actions: [{ type: 'gantt:drop-segment', segment: { ...segment, id: 'b' } }] },
      { id: 'c', actions: [{ type: 'gantt:drop-segment', segment: { ...segment, id: 'c' } }] },
    ])
    await manager.seek(3)
    expect(manager.stepIndex.value).toBe(3)
    expect(events.filter((e) => e.startsWith('drop:'))).toEqual(['drop:a', 'drop:b', 'drop:c'])
    // Backward seek restores the captured snapshot for that index.
    await manager.seek(1)
    expect(manager.stepIndex.value).toBe(1)
    expect(events.filter((e) => e.startsWith('drop:'))).toEqual(['drop:a', 'drop:b', 'drop:c'])
    expect(events.filter((e) => e === 'restore')).toHaveLength(1)
    scope.stop()
  })

  it('executes queue:set-slots via transitionToState and reverses it through action frames', async () => {
    const { chart, events, manager, scope } = fixture()
    const ordered = [
      { id: 'p2', processId: 'P2', arrivalTime: 1, endTime: 3, positionTime: 1, lane: 1 },
      { id: 'p3', processId: 'P3', arrivalTime: 2, endTime: 4, positionTime: 2, lane: 0 },
    ]
    manager.load([
      {
        id: 'arrive',
        actions: [
          {
            type: 'queue:drop-segment',
            segment: { ...segment, id: 'p2', processId: 'P2', startTime: 1 },
          },
          {
            type: 'queue:drop-segment',
            segment: { ...segment, id: 'p3', processId: 'P3', startTime: 2 },
          },
        ],
      },
      { id: 'reorder', actions: [{ type: 'queue:set-slots', slots: ordered }] },
    ])
    await manager.play()
    expect(manager.stepIndex.value).toBe(2)
    // Forward: transition carries caller slots verbatim, main state preserved.
    expect(chart.transitionToState).toHaveBeenCalledWith(
      expect.objectContaining({ queue: ordered }),
    )
    expect(chart.transitionToState).toHaveBeenCalledTimes(1)
    const transitionsAfterPlay = events.filter((e) => e === 'restore').length
    // Reverse one step: per-action frame restore replays transitionToState
    // with the pre-reorder snapshot (mock captureState queue is empty).
    await manager.previous()
    expect(manager.stepIndex.value).toBe(1)
    expect(events.filter((e) => e === 'restore').length).toBeGreaterThan(transitionsAfterPlay)
    expect(chart.transitionToState).toHaveBeenLastCalledWith(expect.objectContaining({ queue: [] }))
    // Forward again via next: seek rebuild re-executes set-slots.
    await manager.next()
    expect(manager.stepIndex.value).toBe(2)
    expect(chart.transitionToState).toHaveBeenLastCalledWith(
      expect.objectContaining({ queue: ordered }),
    )
    scope.stop()
  })

  it('deep-copies set-slots payloads so later caller mutation cannot leak in', async () => {
    const { chart, manager, scope } = fixture()
    const ordered = [
      { id: 'p2', processId: 'P2', arrivalTime: 1, endTime: 3, positionTime: 1, lane: 0 },
    ]
    manager.load([{ id: 'reorder', actions: [{ type: 'queue:set-slots', slots: ordered }] }])
    ordered[0]!.lane = 99
    await manager.seek(1)
    expect(chart.transitionToState).toHaveBeenCalledWith(
      expect.objectContaining({
        queue: [expect.objectContaining({ id: 'p2', lane: 0 })],
      }),
    )
    scope.stop()
  })
})

describe('preemptive steps playback reversal', () => {
  it('previous() across preempt beat restores prior state via transition', async () => {
    const { runSjfPreemptive } = await import('../../algorithms/sjf-preemptive')
    const { buildSjfPreemptiveChartSteps } = await import('../../lib/sjf-preemptive-chart-steps')
    const { projectSimulation } = await import('../../lib/simulation-projection')
    const processes = [
      { id: 'p1', label: 'P1', arrivalTime: 0, burstTime: 8, priority: 1 },
      { id: 'p2', label: 'P2', arrivalTime: 1, burstTime: 4, priority: 1 },
    ]
    const built = buildSjfPreemptiveChartSteps(processes, runSjfPreemptive(processes))
    const { chart, manager, scope } = fixture()
    manager.load(built.steps)
    await manager.seek(built.steps.length)
    expect(manager.stepIndex.value).toBe(built.steps.length)
    const projectedEnd = projectSimulation(built.steps)
    expect(projectedEnd.queue).toEqual([])
    expect(projectedEnd.segments.map((seg) => seg.processId)).toEqual(['P1', 'P2', 'P1'])

    // Step back over the final slices; reversal must not throw and must
    // restore the preempted P1 queue presence at the matching prefix.
    await manager.previous()
    expect(manager.stepIndex.value).toBe(built.steps.length - 1)
    const preemptIndex = built.steps.findIndex((step) => step.message?.key === 'preempted')
    expect(preemptIndex).toBeGreaterThanOrEqual(0)
    await manager.seek(preemptIndex + 1)
    const atPreempt = projectSimulation(built.steps, preemptIndex + 1)
    expect(atPreempt.queue.some((slot) => slot.processId === 'P1')).toBe(true)
    await manager.previous()
    expect(manager.stepIndex.value).toBe(preemptIndex)
    expect(chart.transitionToState).toHaveBeenCalled()
    scope.stop()
  })
})

describe('round-robin steps playback reversal', () => {
  it('previous() across quantum-expiry beat restores queue via transition', async () => {
    const { runRoundRobin } = await import('../../algorithms/round-robin')
    const { buildRoundRobinChartSteps } = await import('../../lib/round-robin-chart-steps')
    const { projectSimulation } = await import('../../lib/simulation-projection')
    const processes = [
      { id: 'p1', label: 'P1', arrivalTime: 0, burstTime: 6, priority: 1 },
      { id: 'p2', label: 'P2', arrivalTime: 1, burstTime: 2, priority: 1 },
    ]
    const built = buildRoundRobinChartSteps(processes, runRoundRobin(processes, 3), 3)
    const { chart, manager, scope } = fixture()
    manager.load(built.steps)
    await manager.seek(built.steps.length)
    expect(manager.stepIndex.value).toBe(built.steps.length)
    expect(projectSimulation(built.steps).queue).toEqual([])

    const expireIndex = built.steps.findIndex((step) => step.message?.key === 'quantumExpired')
    expect(expireIndex).toBeGreaterThanOrEqual(0)
    await manager.seek(expireIndex + 1)
    const atExpiry = projectSimulation(built.steps, expireIndex + 1)
    expect(atExpiry.queue.map((slot) => slot.processId)).toEqual(['P2', 'P1'])
    await manager.previous()
    expect(manager.stepIndex.value).toBe(expireIndex)
    expect(chart.transitionToState).toHaveBeenCalled()
    scope.stop()
  })
})
