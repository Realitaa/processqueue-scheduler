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

let nextProcessNumber = processes.value.length + 1

function createProcess(index: number): ProcessRow {
  const number = index + 1

  return {
    id: `p${number}`,
    label: `P${number}`,
    arrivalTime: index === 0 ? 0 : index,
    burstTime: 2 + ((index * 3) % 7),
    priority: 1 + (index % 4),
  }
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

  const additions: ProcessRow[] = []

  for (let index = processes.value.length; index < clamped; index++) {
    additions.push(createProcess(index))
  }

  processes.value = [...processes.value, ...additions]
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

  const count = processes.value.length
  const process = createProcess(count)
  process.label = `P${nextProcessNumber}`

  nextProcessNumber += 1
  processes.value = [...processes.value, process]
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
  nextProcessNumber = rows.length + 1
}

function setTimeQuantum(value: number) {
  timeQuantum.value = Math.min(Math.max(Math.round(value), 1), 10)
}

function resetConfiguration() {
  algorithmId.value = 'fcfs'
  inputMode.value = 'quick'
  processes.value = cloneProcesses(MOCK_PROCESSES)
  timeQuantum.value = DEFAULT_TIME_QUANTUM
  nextProcessNumber = processes.value.length + 1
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
    setTimeQuantum,
    resetConfiguration,
  }
}
