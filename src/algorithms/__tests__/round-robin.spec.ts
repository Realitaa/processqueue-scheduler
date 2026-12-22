import { describe, expect, it } from 'vitest'
import { runRoundRobin } from '../round-robin'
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

describe('runRoundRobin', () => {
  it('rotates FIFO by quantum and finishes in deterministic order', () => {
    const result = runRoundRobin(
      [process('p1', 'P1', 0, 5), process('p2', 'P2', 0, 3), process('p3', 'P3', 0, 1)],
      2,
    )
    // P1 0-2, P2 2-4, P3 4-5 done, P1 5-7, P2 7-8 done, P1 8-9 done.
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['P1', 0, 2],
      ['P2', 2, 4],
      ['P3', 4, 5],
      ['P1', 5, 7],
      ['P2', 7, 8],
      ['P1', 8, 9],
    ])
    const byLabel = new Map(result.results.map((r) => [r.label, r]))
    expect(byLabel.get('P3')).toMatchObject({ completionTime: 5, responseTime: 4, waitingTime: 4 })
    expect(byLabel.get('P2')).toMatchObject({ completionTime: 8, waitingTime: 5 })
    expect(byLabel.get('P1')).toMatchObject({ completionTime: 9, waitingTime: 4, responseTime: 0 })
  })

  it('arrival during quantum joins queue before requeue of running process', () => {
    const result = runRoundRobin([process('p1', 'P1', 0, 6), process('p2', 'P2', 1, 2)], 3)
    // P1 0-3 (P2 arrived t1 waits). P1 requeues behind P2. P2 3-5 done. P1 5-8 done.
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['P1', 0, 3],
      ['P2', 3, 5],
      ['P1', 5, 8],
    ])
  })

  it('arrival exactly at quantum expiry enqueues before requeue', () => {
    const result = runRoundRobin([process('p1', 'P1', 0, 6), process('p2', 'P2', 3, 1)], 3)
    // t3: P1 quantum expires, but P2 arrives at the same instant and queues first.
    // P2 3-4 done, then P1 4-7.
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['P1', 0, 3],
      ['P2', 3, 4],
      ['P1', 4, 7],
    ])
  })

  it('no ready process skipped: every slice respects FIFO rotation', () => {
    const processes = [
      process('p1', 'P1', 0, 4),
      process('p2', 'P2', 0, 4),
      process('p3', 'P3', 2, 2),
    ]
    const result = runRoundRobin(processes, 2)
    // t2: P3 arrives at slice end and queues before P1's requeue -> [P2, P3, P1].
    expect(result.timeline.map((s) => s.label)).toEqual(['P1', 'P2', 'P3', 'P1', 'P2'])
  })

  it('quantum larger than all bursts degenerates to FCFS order', () => {
    const result = runRoundRobin(
      [process('p1', 'P1', 0, 2), process('p2', 'P2', 1, 3), process('p3', 'P3', 2, 1)],
      10,
    )
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['P1', 0, 2],
      ['P2', 2, 5],
      ['P3', 5, 6],
    ])
    expect(result.runs).toHaveLength(3)
  })

  it('quantum 1 interleaves every unit; total execution per process equals burst', () => {
    const processes = [process('p1', 'P1', 0, 2), process('p2', 'P2', 0, 2)]
    const result = runRoundRobin(processes, 1)
    expect(result.timeline.map((s) => s.label)).toEqual(['P1', 'P2', 'P1', 'P2'])
    for (const p of processes) {
      const executed = result.runs
        .filter((r) => r.process.id === p.id)
        .reduce((sum, r) => sum + (r.end - r.start), 0)
      expect(executed).toBe(p.burstTime)
    }
  })

  it('smaller quantum increases slice count and average waiting time here', () => {
    const processes = [process('p1', 'P1', 0, 6), process('p2', 'P2', 0, 6)]
    const q1 = runRoundRobin(processes, 1)
    const q6 = runRoundRobin(processes, 6)
    expect(q1.runs.length).toBeGreaterThan(q6.runs.length)
    expect(q1.averages.waitingTime).toBeGreaterThan(q6.averages.waitingTime)
    // response times equal first-start: q1 P2 starts at 1, q6 P2 starts at 6.
    const p2q1 = q1.results.find((r) => r.label === 'P2')!
    const p2q6 = q6.results.find((r) => r.label === 'P2')!
    expect(p2q1.responseTime).toBe(1)
    expect(p2q6.responseTime).toBe(6)
  })

  it('handles idle gaps and empty input', () => {
    const result = runRoundRobin([process('p1', 'P1', 3, 2), process('p2', 'P2', 9, 3)], 2)
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['IDLE', 0, 3],
      ['P1', 3, 5],
      ['IDLE', 5, 9],
      ['P2', 9, 11],
      ['P2', 11, 12],
    ])
    const empty = runRoundRobin([], 2)
    expect(empty.timeline).toEqual([])
    expect(empty.makespan).toBe(0)
    expect(empty.averages).toEqual({ turnaroundTime: 0, waitingTime: 0, responseTime: 0 })
  })

  it('invalid quantum falls back to 1', () => {
    const processes = [process('p1', 'P1', 0, 2), process('p2', 'P2', 0, 2)]
    expect(runRoundRobin(processes, 0).timeline.map((s) => s.label)).toEqual([
      'P1',
      'P2',
      'P1',
      'P2',
    ])
    expect(runRoundRobin(processes, Number.NaN).runs.length).toBe(4)
  })

  it('matches lecture example 1: simultaneous arrivals, quantum 3', () => {
    const result = runRoundRobin(
      [
        process('p1', 'P1', 0, 10),
        process('p2', 'P2', 0, 5),
        process('p3', 'P3', 0, 8),
        process('p4', 'P4', 0, 6),
      ],
      3,
    )
    expect(result.timeline.map((s) => `${s.label}@${s.start}`).join(' ')).toBe(
      'P1@0 P2@3 P3@6 P4@9 P1@12 P2@15 P3@17 P4@20 P1@23 P3@26 P1@28',
    )
    expect(result.results.map((r) => r.completionTime)).toEqual([29, 17, 28, 23])
    expect(result.results.map((r) => r.turnaroundTime)).toEqual([29, 17, 28, 23])
    expect(result.results.map((r) => r.waitingTime)).toEqual([19, 12, 20, 17])
    expect(result.averages).toMatchObject({ turnaroundTime: 24.25, waitingTime: 17 })
  })

  it('matches lecture example 2: staggered arrivals, quantum 2', () => {
    const result = runRoundRobin(
      [
        process('p1', 'P1', 0, 5),
        process('p2', 'P2', 1, 4),
        process('p3', 'P3', 2, 2),
        process('p4', 'P4', 3, 3),
      ],
      2,
    )
    expect(result.timeline.map((s) => `${s.label}@${s.start}`).join(' ')).toBe(
      'P1@0 P2@2 P3@4 P1@6 P4@8 P2@10 P1@12 P4@13',
    )
    expect(result.results.map((r) => r.completionTime)).toEqual([13, 12, 6, 14])
    expect(result.results.map((r) => r.turnaroundTime)).toEqual([13, 11, 4, 11])
    expect(result.results.map((r) => r.waitingTime)).toEqual([8, 7, 2, 8])
    expect(result.results.map((r) => r.responseTime)).toEqual([0, 1, 2, 5])
    expect(result.averages).toEqual({ turnaroundTime: 9.75, waitingTime: 6.25, responseTime: 2 })
  })

  it('metrics: WT = TAT - BT for all results, averages are means', () => {
    const result = runRoundRobin(
      [process('p1', 'P1', 0, 5), process('p2', 'P2', 1, 3), process('p3', 'P3', 2, 4)],
      2,
    )
    for (const r of result.results) {
      expect(r.turnaroundTime).toBe(r.completionTime - r.arrivalTime)
      expect(r.waitingTime).toBe(r.turnaroundTime - r.burstTime)
      expect(r.responseTime).toBeGreaterThanOrEqual(0)
    }
    const mean = (key: 'turnaroundTime' | 'waitingTime' | 'responseTime') =>
      result.results.reduce((sum, r) => sum + r[key], 0) / result.results.length
    expect(result.averages.turnaroundTime).toBeCloseTo(mean('turnaroundTime'))
    expect(result.averages.waitingTime).toBeCloseTo(mean('waitingTime'))
    expect(result.averages.responseTime).toBeCloseTo(mean('responseTime'))
  })
})
