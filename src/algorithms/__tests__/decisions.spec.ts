import { describe, expect, it } from 'vitest'
import { ALGORITHMS } from '../../data/algorithmMetadata'
import type { ProcessRow } from '../../types/scheduler'
import { countContextSwitches, runSchedule } from '..'
import { explainDecision } from '../decisions'

/** Rows are [arrival, burst, priority]. */
function rows(...data: [number, number, number?][]): ProcessRow[] {
  return data.map(([arrivalTime, burstTime, priority = 1], index) => ({
    id: `p${index + 1}`,
    label: `P${index + 1}`,
    arrivalTime,
    burstTime,
    priority,
  }))
}

/** Deterministic pseudo-random sets covering ties, idle gaps, and preemption. */
function generatedSets(count: number): ProcessRow[][] {
  let seed = 7
  const next = (max: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % max
  return Array.from({ length: count }, () =>
    rows(
      ...Array.from(
        { length: 3 + next(5) },
        () => [next(14), 1 + next(7), 1 + next(4)] as [number, number, number],
      ),
    ),
  )
}

describe.each(ALGORITHMS.map((algorithm) => algorithm.id))('%s decisions', (id) => {
  it('always match the process that runs next on the timeline', () => {
    for (const processes of generatedSets(80)) {
      const result = runSchedule(id, processes, 2)
      const byId = new Map(processes.map((process) => [process.id, process.label]))
      for (const decision of result.decisions) {
        const segment = result.timeline.find(
          (item) => item.start <= decision.time && decision.time < item.end,
        )
        expect(byId.get(decision.chosenId)).toBe(segment?.label)
        expect(decision.candidates.every((item) => item.arrivalTime <= decision.time)).toBe(true)
        expect(explainDecision(id, decision).chosen.id).toBe(decision.chosenId)
      }
      const times = result.decisions.map((decision) => decision.time)
      expect(new Set(times).size).toBe(times.length)
      for (const segment of result.timeline.filter((item) => item.label !== 'IDLE')) {
        expect(times).toContain(segment.start)
      }
    }
  })

  it('records the first start time behind response time', () => {
    for (const processes of generatedSets(20)) {
      const result = runSchedule(id, processes, 2)
      for (const row of result.results) {
        const first = result.timeline.find((segment) => segment.label === row.label)!
        expect(row.firstStartTime).toBe(first.start)
        expect(row.responseTime).toBe(first.start - row.arrivalTime)
      }
    }
  })
})

describe('explainDecision', () => {
  it('reports an arrival that does not preempt', () => {
    const result = runSchedule('sjf-preemptive', rows([0, 4], [1, 6], [2, 5]), 2)
    const check = result.decisions[1]!
    expect(check).toMatchObject({ time: 1, kind: 'preemption-check', chosenId: 'p1' })
    expect(explainDecision('sjf-preemptive', check)).toMatchObject({ type: 'best', value: 3 })
  })

  it('keeps the running process when the values tie', () => {
    const result = runSchedule('sjf-preemptive', rows([0, 5], [2, 3], [9, 1]), 2)
    const check = result.decisions[1]!
    expect(explainDecision('sjf-preemptive', check)).toMatchObject({
      type: 'keeps-running-tie',
      chosen: { id: 'p1' },
      tied: [{ id: 'p2' }],
    })
  })

  it('reports ties and single candidates', () => {
    const result = runSchedule('sjf-nonpreemptive', rows([0, 2], [0, 2], [9, 1]), 2)
    expect(explainDecision('sjf-nonpreemptive', result.decisions[0]!).type).toBe('tie')
    expect(explainDecision('sjf-nonpreemptive', result.decisions[1]!).type).toBe('only')
  })
})

it('counts context switches between different processes only', () => {
  // P1 0-2, P1 2-4 (alone), P2 6-8, P3 8-9.
  const result = runSchedule('round-robin', rows([0, 4], [6, 2], [7, 1]), 2)
  expect(countContextSwitches(result)).toBe(2)
})
