import { describe, expect, it } from 'vitest'
import { responseRatio, runHrn } from '../hrn'
import { runPriorityNonpreemptive } from '../priority-nonpreemptive'
import { runFcfs } from '../fcfs'
import { runSjfNonpreemptive } from '../sjf-nonpreemptive'
import type { ProcessRow } from '../../types/scheduler'

function process(
  id: string,
  label: string,
  arrivalTime: number,
  burstTime: number,
  priority = 1,
): ProcessRow {
  return { id, label, arrivalTime, burstTime, priority }
}

const classic: ProcessRow[] = [
  process('p1', 'P1', 0, 5),
  process('p2', 'P2', 1, 3),
  process('p3', 'P3', 2, 8),
  process('p4', 'P4', 4, 2),
]

describe('runSjfNonpreemptive', () => {
  it('selects shortest arrived burst at each decision, ignoring future arrivals', () => {
    const result = runSjfNonpreemptive(classic)
    // t0: P1 (only) runs 0-5. t5: ready P2(3),P3(8),P4(2) -> P4. t7: P2. t10: P3.
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['P1', 0, 5],
      ['P4', 5, 7],
      ['P2', 7, 10],
      ['P3', 10, 18],
    ])
    expect(result.results.map((r) => r.label)).toEqual(['P1', 'P2', 'P3', 'P4'])
    const byLabel = new Map(result.results.map((r) => [r.label, r]))
    expect(byLabel.get('P4')).toMatchObject({ completionTime: 7, waitingTime: 1, responseTime: 1 })
    expect(byLabel.get('P2')).toMatchObject({ completionTime: 10, waitingTime: 6, responseTime: 6 })
    expect(byLabel.get('P3')).toMatchObject({ completionTime: 18, waitingTime: 8, responseTime: 8 })
    expect(result.makespan).toBe(18)
  })

  it('breaks burst ties by arrival, then input order', () => {
    const result = runSjfNonpreemptive([
      process('p1', 'P1', 0, 4),
      process('p3', 'P3', 2, 2),
      process('p2', 'P2', 1, 2),
    ])
    // t0 P1. t4: P2 and P3 both burst 2 -> earlier arrival P2 first.
    expect(result.timeline.map((s) => s.label)).toEqual(['P1', 'P2', 'P3'])

    const sameArrival = runSjfNonpreemptive([process('p2', 'P2', 0, 2), process('p1', 'P1', 0, 2)])
    expect(sameArrival.timeline.map((s) => s.label)).toEqual(['P2', 'P1'])
  })

  it('does not preempt a running long job for a shorter arrival', () => {
    const result = runSjfNonpreemptive([process('p1', 'P1', 0, 10), process('p2', 'P2', 1, 1)])
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['P1', 0, 10],
      ['P2', 10, 11],
    ])
  })

  it('inserts IDLE before first arrival', () => {
    const result = runSjfNonpreemptive([process('p1', 'P1', 3, 2)])
    expect(result.timeline).toEqual([
      { id: 's1', label: 'IDLE', start: 0, end: 3 },
      { id: 's2', label: 'P1', start: 3, end: 5 },
    ])
  })
})

describe('runPriorityNonpreemptive', () => {
  it('selects smallest priority value among arrived processes', () => {
    const result = runPriorityNonpreemptive([
      process('p1', 'P1', 0, 5, 3),
      process('p2', 'P2', 1, 3, 1),
      process('p3', 'P3', 2, 8, 2),
      process('p4', 'P4', 4, 2, 1),
    ])
    // t0 P1. t5: priorities P2=1,P4=1,P3=2 -> tie P2/P4, earlier arrival P2. Then P4, then P3.
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['P1', 0, 5],
      ['P2', 5, 8],
      ['P4', 8, 10],
      ['P3', 10, 18],
    ])
    const byLabel = new Map(result.results.map((r) => [r.label, r]))
    expect(byLabel.get('P2')).toMatchObject({ waitingTime: 4, turnaroundTime: 7 })
    expect(byLabel.get('P4')).toMatchObject({ waitingTime: 4, turnaroundTime: 6 })
    expect(byLabel.get('P3')).toMatchObject({ waitingTime: 8, turnaroundTime: 16 })
  })

  it('breaks priority ties by arrival then input order; single arrival runs immediately', () => {
    const result = runPriorityNonpreemptive([
      process('p2', 'P2', 0, 2, 1),
      process('p1', 'P1', 0, 2, 1),
    ])
    expect(result.timeline.map((s) => s.label)).toEqual(['P2', 'P1'])
  })
})

describe('runHrn', () => {
  it('recalculates ratios at decision time and can differ from SJF', () => {
    // P1 runs 0-3. At t=3: P2 ratio (2+4)/4=1.5, P3 ratio (1+2)/2=1.5 -> tie, earlier arrival P2?
    // Construct distinguishing case:
    // P1 0/3; P2 1/5; P3 2/3. At t=3: P2 (2+5)/5=1.4, P3 (1+3)/3=1.33 -> HRN picks P2, SJF picks P3.
    const processes = [
      process('p1', 'P1', 0, 3),
      process('p2', 'P2', 1, 5),
      process('p3', 'P3', 2, 3),
    ]
    const hrn = runHrn(processes)
    const sjf = runSjfNonpreemptive(processes)
    expect(hrn.timeline.map((s) => s.label)).toEqual(['P1', 'P2', 'P3'])
    expect(sjf.timeline.map((s) => s.label)).toEqual(['P1', 'P3', 'P2'])
    expect(runFcfs(processes).timeline.map((s) => s.label)).toEqual(['P1', 'P2', 'P3'])
  })

  it('ratio grows with waiting so a long-waiting process eventually wins', () => {
    const entry = { process: process('p1', 'P1', 0, 4), inputIndex: 0 }
    expect(responseRatio(entry, 0)).toBe(1)
    expect(responseRatio(entry, 4)).toBe(2)
    expect(responseRatio(entry, 12)).toBe(4)
  })

  it('breaks ratio ties by arrival then input order', () => {
    // At t=4 after P1: P2 ratio (3+3)/3=2, P3 ratio (2+2)/2=2 -> earlier arrival P2.
    const result = runHrn([
      process('p1', 'P1', 0, 4),
      process('p3', 'P3', 2, 2),
      process('p2', 'P2', 1, 3),
    ])
    expect(result.timeline.map((s) => s.label)).toEqual(['P1', 'P2', 'P3'])
  })

  it('handles idle gaps like FCFS', () => {
    const result = runHrn([process('p1', 'P1', 5, 2)])
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['IDLE', 0, 5],
      ['P1', 5, 7],
    ])
  })
})

describe('shared nonpreemptive invariants', () => {
  it('handles empty input for all three', () => {
    for (const run of [runSjfNonpreemptive, runPriorityNonpreemptive, runHrn]) {
      const result = run([process('x', 'X', 0, 0)].slice(0, 0))
      expect(result.timeline).toEqual([])
      expect(result.makespan).toBe(0)
      expect(result.averages).toEqual({ turnaroundTime: 0, waitingTime: 0, responseTime: 0 })
    }
  })

  it('averages equal plain means of per-process metrics', () => {
    const result = runSjfNonpreemptive(classic)
    const mean = (key: 'turnaroundTime' | 'waitingTime' | 'responseTime') =>
      result.results.reduce((sum, r) => sum + r[key], 0) / result.results.length
    expect(result.averages.turnaroundTime).toBeCloseTo(mean('turnaroundTime'))
    expect(result.averages.waitingTime).toBeCloseTo(mean('waitingTime'))
    expect(result.averages.responseTime).toBeCloseTo(mean('responseTime'))
    for (const r of result.results) {
      expect(r.turnaroundTime).toBe(r.completionTime - r.arrivalTime)
      expect(r.waitingTime).toBe(r.responseTime)
      expect(r.waitingTime).toBeGreaterThanOrEqual(0)
    }
  })
})
