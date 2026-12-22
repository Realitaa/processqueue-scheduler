import { describe, expect, it } from 'vitest'
import { MOCK_PROCESSES } from '../../data/mockData'
import { parseSavedState, serializeState, type SavedState } from '../persistence'

const state: SavedState = {
  algorithmId: 'round-robin',
  inputMode: 'interactive',
  processes: MOCK_PROCESSES.map((row) => ({ ...row })),
  timeQuantum: 3,
  stepIndex: 5,
  speed: 2,
  locale: 'id',
  predictionEnabled: true,
}

const parseWith = (patch: Record<string, unknown>) =>
  parseSavedState(JSON.stringify({ ...JSON.parse(serializeState(state)), ...patch }))

describe('parseSavedState', () => {
  it('restores everything it saved', () => {
    expect(parseSavedState(serializeState(state))).toEqual(state)
  })

  it.each([null, '', 'not json', '[]', '5', '{}'])('ignores unusable text %s', (text) => {
    expect(parseSavedState(text)).toEqual({})
  })

  it('ignores another version', () => {
    expect(parseWith({ version: 2 })).toEqual({})
  })

  it.each([
    ['too few', state.processes.slice(0, 2)],
    ['too many', Array.from({ length: 11 }, (_, i) => ({ ...state.processes[0]!, id: `p${i}` }))],
    ['duplicate ids', [state.processes[0], state.processes[0], state.processes[1]]],
    ['negative arrival', state.processes.map((row) => ({ ...row, arrivalTime: -1 }))],
    ['zero burst', state.processes.map((row) => ({ ...row, burstTime: 0 }))],
    ['not a list', 'p1'],
  ])('drops processes that are %s, along with the step position', (_, processes) => {
    const parsed = parseWith({ processes })
    expect(parsed.processes).toBeUndefined()
    expect(parsed.stepIndex).toBeUndefined()
    expect(parsed.algorithmId).toBe('round-robin')
  })

  it('drops only the fields that are invalid', () => {
    const parsed = parseWith({ speed: 3, locale: 'fr', timeQuantum: 11, inputMode: 'x' })
    expect(parsed).toEqual({
      algorithmId: 'round-robin',
      processes: state.processes,
      predictionEnabled: true,
    })
  })
})
