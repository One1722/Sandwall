import { describe, expect, it } from 'vitest'
import { computeStats } from './stats'

describe('computeStats', () => {
  it('handles empty history', () => {
    expect(computeStats({}, '2025-06-15')).toMatchObject({ played: 0, savedPct: 0, streak: 0, maxStreak: 0 })
  })

  it('counts streaks of consecutive saved days', () => {
    const h = { '2025-06-10': 3, '2025-06-11': 0, '2025-06-12': -1, '2025-06-13': 2, '2025-06-14': 1 }
    const s = computeStats(h, '2025-06-15') // today not finished yet: streak runs through yesterday
    expect(s.streak).toBe(2)
    expect(s.maxStreak).toBe(2)
    expect(s.played).toBe(5)
    expect(s.savedPct).toBe(80)
    expect(s.perfect).toBe(1)
    expect(s.distribution).toEqual([1, 1, 1, 1, 1])
  })

  it('a washed-away today resets the current streak; a gap breaks it', () => {
    expect(computeStats({ '2025-06-14': 3, '2025-06-15': -1 }, '2025-06-15').streak).toBe(0)
    expect(computeStats({ '2025-06-12': 3, '2025-06-14': 3 }, '2025-06-15')).toMatchObject({ streak: 1, maxStreak: 1 })
  })
})
