import { describe, expect, it } from 'vitest'
import { exampleCsv, expectedColumns, parseProcessCsv, toProcessRows } from '../processImport'

describe('parseProcessCsv (strict)', () => {
  it('parses exact header with priority', () => {
    expect(parseProcessCsv('arrival,burst,priority\n0,5,2\n1,3,1\n2,4,3', true)).toEqual({
      ok: true,
      truncated: false,
      rows: [
        { arrivalTime: 0, burstTime: 5, priority: 2 },
        { arrivalTime: 1, burstTime: 3, priority: 1 },
        { arrivalTime: 2, burstTime: 4, priority: 3 },
      ],
    })
  })

  it('parses exact header without priority; priority defaults to 1', () => {
    const result = parseProcessCsv('arrival,burst\n0,5\n1,3\n2,4', false)
    if (!result.ok) throw new Error('expected ok')
    expect(result.rows).toEqual([
      { arrivalTime: 0, burstTime: 5, priority: 1 },
      { arrivalTime: 1, burstTime: 3, priority: 1 },
      { arrivalTime: 2, burstTime: 4, priority: 1 },
    ])
  })

  it('rejects aliases and wrong columns', () => {
    const result = parseProcessCsv('arrivalTime,burst\n0,5\n1,3\n2,4', false)
    expect(result).toEqual({
      ok: false,
      error: {
        code: 'wrongColumns',
        found: ['arrivaltime', 'burst'],
        expected: ['arrival', 'burst'],
      },
    })
    expect(parseProcessCsv('at,bt\n0,5\n1,3\n2,4', false).ok).toBe(false)
    expect(parseProcessCsv('arrival,burst,priority\n0,5,1\n1,3,1\n2,4,1', false).ok).toBe(false)
    expect(parseProcessCsv('arrival,burst\n0,5\n1,3\n2,4', true).ok).toBe(false)
  })

  it('rejects headerless input as missingHeader', () => {
    expect(parseProcessCsv('0,5\n1,3\n2,4', false)).toEqual({
      ok: false,
      error: { code: 'missingHeader', expected: ['arrival', 'burst'] },
    })
  })

  it('rejects invalid row with line number and imports nothing', () => {
    expect(parseProcessCsv('arrival,burst\n0,5\n1,0\n2,4', false)).toEqual({
      ok: false,
      error: { code: 'invalidRow', line: 3 },
    })
    expect(parseProcessCsv('arrival,burst\n0,5\nx,3\n2,4', false)).toEqual({
      ok: false,
      error: { code: 'invalidRow', line: 3 },
    })
    expect(parseProcessCsv('arrival,burst\n0,5\n1,3,9\n2,4', false).ok).toBe(false)
  })

  it('rejects empty and too-few rows', () => {
    expect(parseProcessCsv('', false)).toEqual({ ok: false, error: { code: 'empty' } })
    expect(parseProcessCsv('arrival,burst\n0,5\n1,3', false)).toEqual({
      ok: false,
      error: { code: 'tooFewRows', count: 2 },
    })
  })

  it('more than 10 rows: truncated flag, first 10 kept', () => {
    const lines = ['arrival,burst']
    for (let i = 0; i < 15; i++) lines.push(`${i},${i + 1}`)
    const result = parseProcessCsv(lines.join('\n'), false)
    if (!result.ok) throw new Error('expected ok')
    expect(result.truncated).toBe(true)
    expect(result.rows).toHaveLength(10)
    expect(result.rows[9]).toEqual({ arrivalTime: 9, burstTime: 10, priority: 1 })
  })

  it('handles quoted fields and CRLF', () => {
    const result = parseProcessCsv('"arrival","burst"\r\n"0","5"\r\n"2","3"\r\n"4","1"', false)
    expect(result.ok).toBe(true)
  })

  it('expectedColumns and exampleCsv adapt to schema', () => {
    expect(expectedColumns(true)).toEqual(['arrival', 'burst', 'priority'])
    expect(expectedColumns(false)).toEqual(['arrival', 'burst'])
    expect(exampleCsv(true)).toBe('arrival,burst,priority\n0,5,2\n1,3,1')
    expect(exampleCsv(false)).toBe('arrival,burst\n0,5\n1,3')
  })
})

describe('toProcessRows', () => {
  it('assigns sequential ids/labels and caps at 10', () => {
    const rows = toProcessRows([
      { arrivalTime: 0, burstTime: 5, priority: 2 },
      { arrivalTime: 1, burstTime: 3, priority: 1 },
    ])
    expect(rows).toEqual([
      { id: 'p1', label: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
      { id: 'p2', label: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
    ])
  })
})
