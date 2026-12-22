import type { RoundRobinResult } from '../algorithms/round-robin'
import { compareArrivalThenInput } from '../algorithms/nonpreemptive-scheduler'
import type { ProcessRow } from '../types/scheduler'
import {
  buildPreemptiveChartSteps,
  type PreemptiveChartScenario,
  type PreemptiveReadyEntry,
} from './preemptive-chart-steps'

export type RoundRobinChartScenario = PreemptiveChartScenario

interface QueueEntryEvent {
  time: number
  processId: string
  inputIndex: number
  kindOrder: number
  seq: number
}

/**
 * FIFO ordering for Round Robin: ready processes sorted by their most
 * recent queue-entry sequence (arrival or quantum-expiry requeue).
 */
export function orderByFifoSequence(
  ready: readonly PreemptiveReadyEntry[],
  sequenceOf: (processId: string) => number,
): PreemptiveReadyEntry[] {
  return [...ready].sort(
    (a, b) =>
      sequenceOf(a.process.id) - sequenceOf(b.process.id) ||
      compareArrivalThenInput(
        { process: a.process, inputIndex: a.inputIndex },
        { process: b.process, inputIndex: b.inputIndex },
      ),
  )
}

export function buildRoundRobinChartSteps(
  processes: readonly ProcessRow[],
  result: RoundRobinResult,
  timeQuantum: number,
): RoundRobinChartScenario {
  const quantum = Number.isFinite(timeQuantum) && timeQuantum >= 1 ? Math.floor(timeQuantum) : 1
  const runs = result.runs ?? []

  // Replay queue-entry events to assign FIFO sequence numbers.
  // Rule mirrors the domain scheduler: arrivals up to and including
  // slice end enqueue before that slice's requeue.
  const events: Omit<QueueEntryEvent, 'seq'>[] = []
  const lastRunByProcess = new Map<string, (typeof runs)[number]>()
  for (const run of runs) lastRunByProcess.set(run.process.id, run)

  processes.forEach((process, inputIndex) => {
    events.push({ time: process.arrivalTime, processId: process.id, inputIndex, kindOrder: 1 })
  })
  for (const run of runs) {
    if (run.remainingAfter > 0) {
      events.push({
        time: run.end,
        processId: run.process.id,
        inputIndex: run.inputIndex,
        kindOrder: 2,
      })
    }
  }
  events.sort((a, b) => a.time - b.time || a.kindOrder - b.kindOrder || a.inputIndex - b.inputIndex)
  const sequenced: QueueEntryEvent[] = events.map((event, index) => ({ ...event, seq: index + 1 }))

  function sequenceOfAt(processId: string, time: number): number {
    let seq = Number.MAX_SAFE_INTEGER
    for (const event of sequenced) {
      if (event.time > time) break
      if (event.processId === processId) seq = event.seq
    }
    return seq
  }

  return buildPreemptiveChartSteps(processes, result, {
    arrivalsBeforePreempt: true,
    orderReady: (ready, time) => orderByFifoSequence(ready, (id) => sequenceOfAt(id, time)),
    dispatchMessage: (process, start, resumed, remainingTime) => {
      if (!resumed) {
        return {
          key: 'dispatchRoundRobin',
          params: { label: process.label, time: start } as Record<string, string | number>,
        }
      }
      return {
        key: 'dispatchResumed',
        params: { label: process.label, time: start, remaining: remainingTime },
      }
    },
    preemptedMessage: (process, time, remainingTime) => ({
      key: 'quantumExpired',
      params: { label: process.label, time, remaining: remainingTime, quantum },
    }),
  })
}
