import Papa from 'papaparse'
import { PROCESS_COUNT_MAX } from '../data/mockData'
import type { ProcessRow } from '../types/scheduler'

export interface ImportedProcess {
  arrivalTime: number
  burstTime: number
  priority: number
}

export type ImportErrorCode =
  | 'empty'
  | 'missingHeader'
  | 'wrongColumns'
  | 'invalidRow'
  | 'tooFewRows'

export interface ImportError {
  code: ImportErrorCode
  /** 1-based source line for row errors (header is line 1). */
  line?: number
  /** Raw header cells found, for wrongColumns errors. */
  found?: string[]
  /** Expected header cells for the active schema. */
  expected?: string[]
  /** Number of valid rows found, for tooFewRows errors. */
  count?: number
}

export type ImportResult =
  | { ok: true; rows: ImportedProcess[]; truncated: boolean }
  | { ok: false; error: ImportError }

export function expectedColumns(requiresPriority: boolean): string[] {
  return requiresPriority ? ['arrival', 'burst', 'priority'] : ['arrival', 'burst']
}

function toInt(value: unknown): number | null {
  const text = String(value ?? '').trim()
  if (text === '') return null
  const parsed = Number(text)
  if (!Number.isFinite(parsed) || !Number.isInteger(parsed)) return null
  return parsed
}

/**
 * Strict CSV import. The header row must match the expected columns for
 * the selected algorithm exactly (`arrival,burst` or
 * `arrival,burst,priority`). Any malformed row rejects the whole import;
 * more than `PROCESS_COUNT_MAX` valid rows imports the first 10 and
 * reports truncation.
 */
export function parseProcessCsv(text: string, requiresPriority: boolean): ImportResult {
  const expected = expectedColumns(requiresPriority)
  if (text.trim() === '') return { ok: false, error: { code: 'empty' } }

  const parsed = Papa.parse<string[]>(text, {
    header: false,
    skipEmptyLines: 'greedy',
  })
  const grid = parsed.data.filter((row) => row.some((cell) => cell.trim() !== ''))
  if (grid.length === 0) return { ok: false, error: { code: 'empty' } }

  const [headerRow, ...dataRows] = grid as [string[], ...string[][]]
  const found = headerRow.map((cell) => cell.trim().toLowerCase())
  const headerLooksNumeric = found.some((cell) => cell !== '' && Number.isFinite(Number(cell)))
  if (headerLooksNumeric) return { ok: false, error: { code: 'missingHeader', expected } }
  const columnsOk =
    found.length === expected.length && expected.every((column, index) => found[index] === column)
  if (!columnsOk) {
    return { ok: false, error: { code: 'wrongColumns', found, expected } }
  }

  const rows: ImportedProcess[] = []
  for (let index = 0; index < dataRows.length; index++) {
    const cells = dataRows[index]!
    const line = index + 2
    if (cells.length !== expected.length) {
      return { ok: false, error: { code: 'invalidRow', line } }
    }
    const arrivalTime = toInt(cells[0])
    const burstTime = toInt(cells[1])
    const priority = requiresPriority ? toInt(cells[2]) : 1
    if (
      arrivalTime === null ||
      burstTime === null ||
      priority === null ||
      arrivalTime < 0 ||
      burstTime <= 0
    ) {
      return { ok: false, error: { code: 'invalidRow', line } }
    }
    rows.push({ arrivalTime, burstTime, priority })
  }

  if (rows.length < 3) {
    return { ok: false, error: { code: 'tooFewRows', count: rows.length } }
  }
  return {
    ok: true,
    rows: rows.slice(0, PROCESS_COUNT_MAX),
    truncated: rows.length > PROCESS_COUNT_MAX,
  }
}

/** Example CSV text (header + two rows) for templates and prompts. */
export function exampleCsv(requiresPriority: boolean): string {
  return requiresPriority ? 'arrival,burst,priority\n0,5,2\n1,3,1' : 'arrival,burst\n0,5\n1,3'
}

/** Builds fresh process rows (P1…Pn, p1…pn) from imported values. */
export function toProcessRows(imported: readonly ImportedProcess[]): ProcessRow[] {
  return imported.slice(0, PROCESS_COUNT_MAX).map((row, index) => ({
    id: `p${index + 1}`,
    label: `P${index + 1}`,
    arrivalTime: row.arrivalTime,
    burstTime: row.burstTime,
    priority: row.priority,
  }))
}
