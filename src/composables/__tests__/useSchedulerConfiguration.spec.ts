import { beforeEach, describe, expect, it } from 'vitest'
import { useSchedulerConfiguration } from '../useSchedulerConfiguration'

const config = useSchedulerConfiguration()

describe('useSchedulerConfiguration', () => {
  beforeEach(() => config.resetConfiguration())

  it('keeps ids and labels unique when adding after a removal', () => {
    config.removeProcess('p2')
    config.addProcess()
    const rows = config.processes.value
    expect(new Set(rows.map((row) => row.id)).size).toBe(rows.length)
    expect(new Set(rows.map((row) => row.label)).size).toBe(rows.length)
  })

  it('always generates valid random processes with sequential labels', () => {
    config.setProcessCount(10)
    for (let run = 0; run < 200; run++) {
      config.randomizeProcesses()
      const rows = config.processes.value
      expect(rows.map((row) => row.label)).toEqual(rows.map((_, index) => `P${index + 1}`))
      expect(rows[0]!.arrivalTime).toBe(0)
      expect(config.isConfigurationValid.value).toBe(true)
      expect(rows.every((row) => Number.isInteger(row.arrivalTime) && row.priority >= 1)).toBe(true)
    }
  })
})
