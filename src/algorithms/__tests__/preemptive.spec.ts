import { describe, expect, it } from 'vitest'
import { runPriorityPreemptive } from '../priority-preemptive'
import { runSjfPreemptive } from '../sjf-preemptive'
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

describe('runSjfPreemptive (SRTF)', () => {
  it('preempts when a shorter-remaining process arrives', () => {
    const result = runSjfPreemptive([
      process('p1', 'P1', 0, 8),
      process('p2', 'P2', 1, 4),
      process('p3', 'P3', 2, 9),
      process('p4', 'P4', 3, 5),
    ])
    // t0 P1. t1 P2 (4 < 7 rem) preempts. t2 P3 rem9 no. t3 P4 rem5 vs P2 rem2 no.
    // P2 runs 1-5. t5 ready P1 rem7, P3 9, P4 5 -> P4 5-10. t10 P1 rem7 -> 10-17. t17 P3.
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['P1', 0, 1],
      ['P2', 1, 5],
      ['P4', 5, 10],
      ['P1', 10, 17],
      ['P3', 17, 26],
    ])
    expect(result.runs.map((r) => [r.process.label, r.start, r.end, r.remainingAfter])).toEqual([
      ['P1', 0, 1, 7],
      ['P2', 1, 5, 0],
      ['P4', 5, 10, 0],
      ['P1', 10, 17, 0],
      ['P3', 17, 26, 0],
    ])
    const byLabel = new Map(result.results.map((r) => [r.label, r]))
    expect(byLabel.get('P1')).toMatchObject({
      completionTime: 17,
      turnaroundTime: 17,
      waitingTime: 9,
      responseTime: 0,
    })
    expect(byLabel.get('P2')).toMatchObject({ completionTime: 5, responseTime: 0, waitingTime: 0 })
    expect(byLabel.get('P4')).toMatchObject({ completionTime: 10, waitingTime: 2, responseTime: 2 })
    expect(result.makespan).toBe(26)
  })

  it('does not preempt on equal remaining time', () => {
    const result = runSjfPreemptive([process('p1', 'P1', 0, 4), process('p2', 'P2', 2, 2)])
    // t2: P1 rem 2, P2 rem 2 -> tie, incumbent continues.
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['P1', 0, 4],
      ['P2', 4, 6],
    ])
  })

  it('arrival exactly at completion does not create zero-length slice', () => {
    const result = runSjfPreemptive([process('p1', 'P1', 0, 3), process('p2', 'P2', 3, 2)])
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['P1', 0, 3],
      ['P2', 3, 5],
    ])
    expect(result.runs.map((r) => r.process.label)).toEqual(['P1', 'P2'])
  })

  it('multiple processes arriving simultaneously: shortest remaining first, ties by input order', () => {
    const result = runSjfPreemptive([
      process('p2', 'P2', 0, 2),
      process('p1', 'P1', 0, 2),
      process('p3', 'P3', 0, 5),
    ])
    expect(result.timeline.map((s) => s.label)).toEqual(['P2', 'P1', 'P3'])
  })

  it('preempts same process multiple times across arrivals', () => {
    const result = runSjfPreemptive([
      process('p1', 'P1', 0, 10),
      process('p2', 'P2', 1, 2),
      process('p3', 'P3', 4, 1),
    ])
    // P1 0-1 (rem9). P2 1-3. CPU free at 3 but P1 rem9 vs nothing? P1 resumes 3-4 (rem8),
    // t4 P3 rem1 preempts. P3 4-5. P1 5-13.
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['P1', 0, 1],
      ['P2', 1, 3],
      ['P1', 3, 4],
      ['P3', 4, 5],
      ['P1', 5, 13],
    ])
  })

  it('handles idle gaps and empty input', () => {
    const result = runSjfPreemptive([process('p1', 'P1', 3, 2), process('p2', 'P2', 9, 1)])
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['IDLE', 0, 3],
      ['P1', 3, 5],
      ['IDLE', 5, 9],
      ['P2', 9, 10],
    ])
    const empty = runSjfPreemptive([])
    expect(empty.timeline).toEqual([])
    expect(empty.makespan).toBe(0)
    expect(empty.averages).toEqual({ turnaroundTime: 0, waitingTime: 0, responseTime: 0 })
  })

  it('metrics: WT = TAT - BT, RT = first start - AT, averages are means', () => {
    const result = runSjfPreemptive([
      process('p1', 'P1', 0, 8),
      process('p2', 'P2', 1, 4),
      process('p3', 'P3', 2, 9),
      process('p4', 'P4', 3, 5),
    ])
    for (const r of result.results) {
      expect(r.turnaroundTime).toBe(r.completionTime - r.arrivalTime)
      expect(r.waitingTime).toBe(r.turnaroundTime - r.burstTime)
      expect(r.responseTime).toBeGreaterThanOrEqual(0)
      expect(r.waitingTime).toBeGreaterThanOrEqual(r.responseTime)
    }
    const mean = (key: 'turnaroundTime' | 'waitingTime' | 'responseTime') =>
      result.results.reduce((sum, r) => sum + r[key], 0) / result.results.length
    expect(result.averages.turnaroundTime).toBeCloseTo(mean('turnaroundTime'))
    expect(result.averages.waitingTime).toBeCloseTo(mean('waitingTime'))
    expect(result.averages.responseTime).toBeCloseTo(mean('responseTime'))
  })
})

describe('runPriorityPreemptive', () => {
  it('preempts on strictly higher priority arrival', () => {
    const result = runPriorityPreemptive([
      process('p1', 'P1', 0, 5, 3),
      process('p2', 'P2', 1, 3, 1),
      process('p3', 'P3', 2, 8, 2),
    ])
    // P1 0-1. P2 (pri1) 1-4 completes. t4 ready P3 pri2 vs P1 pri3 -> P3 4-12. P1 12-16.
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['P1', 0, 1],
      ['P2', 1, 4],
      ['P3', 4, 12],
      ['P1', 12, 16],
    ])
    const byLabel = new Map(result.results.map((r) => [r.label, r]))
    expect(byLabel.get('P2')).toMatchObject({ completionTime: 4, responseTime: 0 })
    expect(byLabel.get('P1')).toMatchObject({
      completionTime: 16,
      waitingTime: 11,
      responseTime: 0,
    })
    expect(byLabel.get('P3')).toMatchObject({ completionTime: 12, waitingTime: 2, responseTime: 2 })
  })

  it('does not preempt on equal priority', () => {
    const result = runPriorityPreemptive([
      process('p1', 'P1', 0, 5, 2),
      process('p2', 'P2', 1, 2, 2),
    ])
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['P1', 0, 5],
      ['P2', 5, 7],
    ])
  })

  it('consecutive preemptions: escalating priorities chain', () => {
    const result = runPriorityPreemptive([
      process('p1', 'P1', 0, 6, 5),
      process('p2', 'P2', 1, 3, 4),
      process('p3', 'P3', 2, 2, 3),
      process('p4', 'P4', 3, 1, 2),
    ])
    // P1 0-1 (rem5). P2 1-2 (rem2). P3 2-3 (rem1). P4 3-4 done.
    // t4: P3 pri3 rem1 -> 4-5 done. t5: P2 pri4 rem2 -> 5-7 done. t7: P1 -> 7-12.
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['P1', 0, 1],
      ['P2', 1, 2],
      ['P3', 2, 3],
      ['P4', 3, 4],
      ['P3', 4, 5],
      ['P2', 5, 7],
      ['P1', 7, 12],
    ])
    const p1Runs = result.runs.filter((r) => r.process.label === 'P1')
    expect(p1Runs).toHaveLength(2)
  })

  it('simultaneous arrivals: highest priority first, ties by input order', () => {
    const result = runPriorityPreemptive([
      process('p2', 'P2', 0, 2, 1),
      process('p1', 'P1', 0, 2, 1),
      process('p3', 'P3', 0, 3, 2),
    ])
    expect(result.timeline.map((s) => s.label)).toEqual(['P2', 'P1', 'P3'])
  })

  it('arrival exactly at completion: no preempt beat needed, next dispatch picks by priority', () => {
    const result = runPriorityPreemptive([
      process('p1', 'P1', 0, 3, 1),
      process('p2', 'P2', 3, 4, 3),
      process('p3', 'P3', 3, 2, 2),
    ])
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['P1', 0, 3],
      ['P3', 3, 5],
      ['P2', 5, 9],
    ])
  })

  it('handles idle gaps and empty input', () => {
    const result = runPriorityPreemptive([process('p1', 'P1', 4, 2, 5)])
    expect(result.timeline.map((s) => [s.label, s.start, s.end])).toEqual([
      ['IDLE', 0, 4],
      ['P1', 4, 6],
    ])
    const empty = runPriorityPreemptive([])
    expect(empty.timeline).toEqual([])
    expect(empty.makespan).toBe(0)
  })

  it('total executed time per process equals burst time', () => {
    const processes = [
      process('p1', 'P1', 0, 6, 3),
      process('p2', 'P2', 1, 4, 1),
      process('p3', 'P3', 3, 5, 2),
    ]
    const result = runPriorityPreemptive(processes)
    for (const p of processes) {
      const executed = result.runs
        .filter((r) => r.process.id === p.id)
        .reduce((sum, r) => sum + (r.end - r.start), 0)
      expect(executed).toBe(p.burstTime)
    }
  })
})
