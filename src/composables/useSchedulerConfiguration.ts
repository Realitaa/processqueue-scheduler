import type { AlgorithmId, InputMode, ProcessRow } from '../types/scheduler'
import { computed, readonly, ref } from 'vue'
import { getAlgorithm } from '../data/algorithmMetadata'
import {
  DEFAULT_TIME_QUANTUM,
  MOCK_PROCESSES,
  PROCESS_COUNT_MAX,
  PROCESS_COUNT_MIN,
} from '../data/mockData'

const algorithmId = ref<AlgorithmId>('fcfs')
const inputMode = ref<InputMode>('quick')
const processes = ref<ProcessRow[]>(cloneProcesses(MOCK_PROCESSES))
const timeQuantum = ref(DEFAULT_TIME_QUANTUM)

function cloneProcesses(source: ProcessRow[]): ProcessRow[] {
  return source.map((process) => ({ ...process }))
}

function randomInt(min: number, max: number) {
  return min + Math.floor(Math.random() * (max - min + 1))
}

/** Highest number in use plus one, so ids and labels stay unique after removals. */
function nextProcessNumber(rows: readonly ProcessRow[]) {
  return rows.reduce((max, row) => Math.max(max, Number(/\d+$/.exec(row.id)?.[0] ?? 0)), 0) + 1
}

/** Random valid process arriving at or shortly after the latest existing arrival. */
function createProcess(rows: readonly ProcessRow[]): ProcessRow {
  const number = nextProcessNumber(rows)
  const latestArrival = rows.reduce((max, row) => Math.max(max, row.arrivalTime), 0)

  return {
    id: `p${number}`,
    label: `P${number}`,
    arrivalTime: rows.length === 0 ? 0 : latestArrival + randomInt(0, 3),
    burstTime: randomInt(1, 9),
    priority: randomInt(1, 5),
  }
}

function appendProcesses(rows: readonly ProcessRow[], target: number): ProcessRow[] {
  const next = [...rows]
  while (next.length < target) next.push(createProcess(next))
  return next
}

function resizeProcesses(target: number) {
  const clamped = Math.min(Math.max(target, PROCESS_COUNT_MIN), PROCESS_COUNT_MAX)

  if (clamped === processes.value.length) {
    return
  }

  if (clamped < processes.value.length) {
    processes.value = processes.value.slice(0, clamped)
    return
  }

  processes.value = appendProcesses(processes.value, clamped)
}

/** Replaces every process with fresh random data, keeping the count. */
function randomizeProcesses() {
  processes.value = appendProcesses([], processes.value.length)
}

const algorithm = computed(() => getAlgorithm(algorithmId.value))

const processCount = computed(() => processes.value.length)

const canAddProcess = computed(() => processes.value.length < PROCESS_COUNT_MAX)

const canRemoveProcess = computed(() => processes.value.length > PROCESS_COUNT_MIN)

const isConfigurationValid = computed(
  () =>
    processes.value.length >= PROCESS_COUNT_MIN &&
    processes.value.length <= PROCESS_COUNT_MAX &&
    processes.value.every(
      (process) =>
        process.arrivalTime >= 0 && process.burstTime > 0 && Number.isInteger(process.priority),
    ),
)

function setAlgorithm(id: AlgorithmId) {
  algorithmId.value = id
}

function setInputMode(mode: InputMode) {
  inputMode.value = mode
}

function setProcessCount(count: number) {
  resizeProcesses(count)
}

function addProcess() {
  if (!canAddProcess.value) {
    return
  }

  processes.value = appendProcesses(processes.value, processes.value.length + 1)
}

function removeProcess(id: string) {
  if (!canRemoveProcess.value) {
    return
  }

  processes.value = processes.value.filter((process) => process.id !== id)
}

function updateProcess(id: string, patch: Partial<Omit<ProcessRow, 'id' | 'label'>>) {
  processes.value = processes.value.map((process) =>
    process.id === id ? { ...process, ...patch } : process,
  )
}

function replaceProcesses(rows: ProcessRow[]) {
  processes.value = rows.map((process) => ({ ...process }))
}

function setTimeQuantum(value: number) {
  timeQuantum.value = Math.min(Math.max(Math.round(value), 1), 10)
}

function resetConfiguration() {
  algorithmId.value = 'fcfs'
  inputMode.value = 'quick'
  processes.value = cloneProcesses(MOCK_PROCESSES)
  timeQuantum.value = DEFAULT_TIME_QUANTUM
}

export function useSchedulerConfiguration() {
  return {
    algorithmId: readonly(algorithmId),
    algorithm,
    inputMode: readonly(inputMode),
    processCount,
    processes,
    timeQuantum: readonly(timeQuantum),
    canAddProcess,
    canRemoveProcess,
    isConfigurationValid,
    setAlgorithm,
    setInputMode,
    setProcessCount,
    addProcess,
    removeProcess,
    updateProcess,
    replaceProcesses,
    randomizeProcesses,
    setTimeQuantum,
    resetConfiguration,
  }
}
