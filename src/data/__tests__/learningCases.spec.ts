import { describe, expect, it } from 'vitest'
import { countContextSwitches, runSchedule } from '../../algorithms'
import { compareAlgorithms } from '../../lib/comparison'
import en from '../../locales/en'
import id from '../../locales/id'
import type { AlgorithmId } from '../../types/scheduler'
import {
  findMatchingCase,
  getLearningCase,
  LEARNING_CASES,
  type LearningCaseId,
} from '../learningCases'
import { PROCESS_COUNT_MAX, PROCESS_COUNT_MIN } from '../mockData'

function run(caseId: LearningCaseId, algorithmId?: AlgorithmId, quantum?: number) {
  const item = getLearningCase(caseId)
  return runSchedule(
    algorithmId ?? item.algorithmId,
    item.processes,
    quantum ?? item.timeQuantum ?? 2,
  )
}

const order = (result: ReturnType<typeof run>) =>
  result.timeline.map((segment) => segment.label).join(' ')

describe('learning cases', () => {
  it('are valid, distinguishable, and translated', () => {
    for (const item of LEARNING_CASES) {
      expect(item.processes.length).toBeGreaterThanOrEqual(PROCESS_COUNT_MIN)
      expect(item.processes.length).toBeLessThanOrEqual(PROCESS_COUNT_MAX)
      expect(findMatchingCase(item.processes)?.id).toBe(item.id)
      expect(en.cases.items[item.id].observe).toBeTruthy()
      expect(id.cases.items[item.id].observe).toBeTruthy()
    }
  })

  it('lecture data gives the lecture averages', () => {
    expect(run('rrSimultaneous').averages).toMatchObject({ turnaroundTime: 24.25, waitingTime: 17 })
    expect(run('rrStaggered').averages).toEqual({
      turnaroundTime: 9.75,
      waitingTime: 6.25,
      responseTime: 2,
    })
    expect(run('rrExercise').averages).toEqual({
      turnaroundTime: 16.75,
      waitingTime: 11.25,
      responseTime: 2,
    })
  })

  it('convoy: FCFS waits 17 on average, SJF only 3', () => {
    expect(run('convoy').averages.waitingTime).toBe(17)
    expect(run('convoy', 'sjf-nonpreemptive').averages.waitingTime).toBe(3)
  })

  it('small quantum: many switches, while quantum 10 equals FCFS', () => {
    const small = run('rrSmallQuantum')
    const large = run('rrSmallQuantum', undefined, 10)
    expect(countContextSwitches(small)).toBeGreaterThan(3 * countContextSwitches(large))
    expect(order(large)).toBe(order(run('rrSmallQuantum', 'fcfs')))
  })

  it('preemptive SJF waits 6.5 on average, non-preemptive 7.75', () => {
    expect(run('sjfPreemption').averages.waitingTime).toBe(6.5)
    expect(run('sjfPreemption', 'sjf-nonpreemptive').averages.waitingTime).toBe(7.75)
  })

  it('starvation: P1 arrives first, is interrupted at 1ms, and finishes last', () => {
    const result = run('starvation')
    const first = result.results[0]!
    expect(result.timeline[0]).toMatchObject({ label: 'P1', end: 1 })
    expect(first.completionTime).toBe(result.makespan)
    expect(first.waitingTime).toBe(16)
  })

  it('HRN picks the long waiter P2 where SJF picks the shorter newcomer P3', () => {
    expect(order(run('hrnBalance'))).toBe('P1 P2 P3 P4')
    expect(order(run('hrnBalance', 'sjf-nonpreemptive'))).toBe('P1 P3 P2 P4')
  })
})

it('comparison marks every algorithm that reaches the lowest value', () => {
  const rows = compareAlgorithms(getLearningCase('convoy').processes, 2)
  expect(rows).toHaveLength(7)
  const best = rows.filter((row) => row.best.includes('waitingTime')).map((row) => row.id)
  expect(best).toEqual(expect.arrayContaining(['sjf-nonpreemptive', 'sjf-preemptive']))
  expect(best).not.toContain('fcfs')
})
