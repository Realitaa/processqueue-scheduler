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

  it('arrival exactly at quantum expiry enqueues after requeue', () => {
    const result = runRoundRobin([process('p1', 'P1', 0, 6), process('p2', 'P2', 3, 1)], 3)
    // t3: P1 quantum expires, requeues; P2 arrival same instant queues behind P1.
    // P1 3-6 done (remaining 3 = quantum), then P2 6-7.
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['P1', 0, 3],
      ['P1', 3, 6],
      ['P2', 6, 7],
    ])
  })

  it('no ready process skipped: every slice respects FIFO rotation', () => {
    const processes = [
      process('p1', 'P1', 0, 4),
      process('p2', 'P2', 0, 4),
      process('p3', 'P3', 2, 2),
    ]
    const result = runRoundRobin(processes, 2)
    // P1 0-2, P2 2-4 (P3 arrived t2 at slice end -> queues after P1 requeue? P1 requeued at 2,
    // P3 arrival at 2 joins after, so queue: P1? no wait: running P2 dispatched at 2 from queue
    // state [P1(requeued t2), P3(arrived t2)] -> P1 first at t4.
    expect(result.timeline.map((s) => s.label)).toEqual(['P1', 'P2', 'P1', 'P3', 'P2'])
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
