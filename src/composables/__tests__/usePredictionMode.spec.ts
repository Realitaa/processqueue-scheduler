import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import type { DecisionPoint } from '../../lib/prediction'
import type { DecisionCandidate } from '../../types/scheduler'
import { usePredictionMode } from '../usePredictionMode'

const candidate = (id: string) => ({ id, label: id.toUpperCase() }) as DecisionCandidate

function point(time: number, stopIndex: number, ids: string[]): DecisionPoint {
  return {
    id: `dispatch-${time}`,
    stopIndex,
    revealIndex: stopIndex + 1,
    decision: {
      time,
      kind: 'dispatch',
      chosenId: ids[0]!,
      runningId: null,
      candidates: ids.map(candidate),
    },
  }
}

function setup() {
  const points = ref([point(0, 0, ['p1']), point(3, 2, ['p2', 'p3']), point(5, 4, ['p3', 'p4'])])
  const stepIndex = ref(0)
  const mode = usePredictionMode(points, stepIndex, ref(6))
  return { points, stepIndex, mode }
}

describe('usePredictionMode', () => {
  it('never stops playback or hides results while disabled', () => {
    const { mode } = setup()
    expect(mode.shouldStop(2)).toBe(false)
    expect(mode.view.value.revealed).toBe(true)
  })

  it('asks only real choices, then scores answers and skips', async () => {
    const { mode, stepIndex } = setup()
    mode.setEnabled(true)
    expect(mode.shouldStop(0)).toBe(false)
    expect(mode.shouldStop(2)).toBe(true)
    expect(mode.view.value.revealed).toBe(false)

    stepIndex.value = 2
    await nextTick()
    mode.answer('p3')
    expect(mode.view.value.feedback).toMatchObject({ isCorrect: false, chosenId: 'p3' })
    expect(mode.isBlocked.value).toBe(true)
    mode.dismissFeedback()
    expect(mode.isBlocked.value).toBe(false)

    stepIndex.value = 4
    await nextTick()
    mode.skip()
    expect(mode.isBlocked.value).toBe(false)
    expect(mode.view.value.summary).toBeNull()

    stepIndex.value = 6
    await nextTick()
    expect(mode.view.value.revealed).toBe(true)
    expect(mode.view.value.summary).toMatchObject({ correct: 0, skipped: 1, total: 2 })
    expect(mode.view.value.summary?.mistakes).toHaveLength(1)
  })

  it('keeps answers when stepping back and clears them when the input changes', async () => {
    const { mode, stepIndex, points } = setup()
    mode.setEnabled(true)
    stepIndex.value = 2
    await nextTick()
    mode.answer('p2')
    stepIndex.value = 1
    await nextTick()
    expect(mode.view.value.feedback).toBeNull()
    expect(mode.shouldStop(2)).toBe(false)

    points.value = [point(3, 2, ['p2', 'p3'])]
    await nextTick()
    expect(mode.shouldStop(2)).toBe(true)
  })
})
