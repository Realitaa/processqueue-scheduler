import type { PlaybackSpeed } from '../composables/useSimulationPlayback'
import type { LocaleCode } from '../locales'
import type { AlgorithmId, InputMode, ProcessRow } from '../types/scheduler'
import { ALGORITHMS } from '../data/algorithmMetadata'
import { PROCESS_COUNT_MAX, PROCESS_COUNT_MIN } from '../data/mockData'
import { SUPPORTED_LOCALES } from '../locales'

export const STORAGE_KEY = 'processqueue:state'
const VERSION = 1

export interface SavedState {
  algorithmId: AlgorithmId
  inputMode: InputMode
  processes: ProcessRow[]
  timeQuantum: number
  stepIndex: number
  speed: PlaybackSpeed
  locale: LocaleCode
  predictionEnabled: boolean
}

type Fields = Record<string, unknown>

function isObject(value: unknown): value is Fields {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isIntegerAtLeast(value: unknown, min: number): value is number {
  return Number.isSafeInteger(value) && (value as number) >= min
}

function isProcess(value: unknown): value is ProcessRow {
  return (
    isObject(value) &&
    typeof value.id === 'string' &&
    value.id !== '' &&
    typeof value.label === 'string' &&
    value.label !== '' &&
    isIntegerAtLeast(value.arrivalTime, 0) &&
    isIntegerAtLeast(value.burstTime, 1) &&
    Number.isSafeInteger(value.priority)
  )
}

function parseProcesses(value: unknown): ProcessRow[] | undefined {
  if (!Array.isArray(value)) return undefined
  if (value.length < PROCESS_COUNT_MIN || value.length > PROCESS_COUNT_MAX) return undefined
  if (!value.every(isProcess)) return undefined
  if (new Set(value.map((row) => row.id)).size !== value.length) return undefined
  return value.map(({ id, label, arrivalTime, burstTime, priority }) => ({
    id,
    label,
    arrivalTime,
    burstTime,
    priority,
  }))
}

export function serializeState(state: SavedState): string {
  return JSON.stringify({ version: VERSION, ...state })
}

/**
 * Reads stored text into the fields that are still valid. Anything missing,
 * malformed, or from another version is left out so defaults apply.
 */
export function parseSavedState(text: string | null): Partial<SavedState> {
  let data: unknown
  try {
    data = JSON.parse(text ?? 'null')
  } catch {
    return {}
  }
  if (!isObject(data) || data.version !== VERSION) return {}

  const state: Partial<SavedState> = {}
  const algorithm = ALGORITHMS.find((item) => item.id === data.algorithmId)
  if (algorithm) state.algorithmId = algorithm.id
  if (data.inputMode === 'quick' || data.inputMode === 'interactive') {
    state.inputMode = data.inputMode
  }
  const processes = parseProcesses(data.processes)
  if (processes) state.processes = processes
  if (isIntegerAtLeast(data.timeQuantum, 1) && data.timeQuantum <= 10) {
    state.timeQuantum = data.timeQuantum
  }
  if (data.speed === 1 || data.speed === 2 || data.speed === 5) state.speed = data.speed
  const locale = SUPPORTED_LOCALES.find((code) => code === data.locale)
  if (locale) state.locale = locale
  if (typeof data.predictionEnabled === 'boolean') {
    state.predictionEnabled = data.predictionEnabled
  }
  // A step position only means something for the exact simulation it came from.
  if (algorithm && processes && state.timeQuantum && isIntegerAtLeast(data.stepIndex, 0)) {
    state.stepIndex = data.stepIndex
  }
  return state
}
