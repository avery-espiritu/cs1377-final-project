import { describe, expect, it } from 'vitest'
import { buildSchedule, CONDITIONS, SCHEDULE_SEED } from './schedule.ts'

describe('assignment schedule', () => {
  it('has 160 entries made of 40 blocks of every condition once', () => {
    const schedule = buildSchedule()
    expect(schedule).toHaveLength(160)
    for (let i = 0; i < 40; i++) {
      const block = schedule.slice(i * 4, i * 4 + 4)
      expect([...block].sort()).toEqual([...CONDITIONS].sort())
    }
  })

  it('is deterministic for the fixed seed', () => {
    expect(buildSchedule(SCHEDULE_SEED)).toEqual(buildSchedule(SCHEDULE_SEED))
    expect(buildSchedule(1)).not.toEqual(buildSchedule(2))
  })
})
