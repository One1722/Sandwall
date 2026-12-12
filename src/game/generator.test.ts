import { describe, expect, it } from 'vitest'
import { CONFIG } from '../config'
import { COLS, ROWS, indicesOf, parseBoard, rowOf, type Tile } from './board'
import { addDays, dailySeed, daysBetween, getDailyPuzzle, localDateString, puzzleNumber } from './daily'
import { FALLBACK_BOARD } from './fallback'
import { flood } from './flood'
import { MAX_BUDGET, MIN_BUDGET, evaluateBoard, generatePuzzle } from './generator'
import { cyrb53, createRng } from './rng'
import { solveCastleOnly, solveFull } from './solver'

const DATES = Array.from({ length: 365 }, (_, i) => addDays(CONFIG.LAUNCH_DATE, i))

describe('rng', () => {
  it('hashes and streams deterministically', () => {
    expect(cyrb53('abc')).toBe(cyrb53('abc'))
    expect(cyrb53('abc')).not.toBe(cyrb53('abd'))
    const a = createRng('seed')
    const b = createRng('seed')
    expect(Array.from({ length: 10 }, () => a.next())).toEqual(Array.from({ length: 10 }, () => b.next()))
  })

  it('int() stays inside its inclusive range', () => {
    const rng = createRng('range')
    for (let i = 0; i < 500; i++) {
      const v = rng.int(3, 5)
      expect(v).toBeGreaterThanOrEqual(3)
      expect(v).toBeLessThanOrEqual(5)
    }
  })
})

describe('daily helpers', () => {
  it('numbers puzzles from the launch date', () => {
    expect(puzzleNumber('2025-01-01', '2025-01-01')).toBe(1)
    expect(puzzleNumber('2025-03-01', '2025-01-01')).toBe(60)
    expect(daysBetween('2025-03-08', '2025-03-10')).toBe(2)
    expect(addDays('2025-12-31', 1)).toBe('2026-01-01')
  })

  it('formats the local date and seeds as specified', () => {
    expect(localDateString(new Date(2025, 0, 5))).toBe('2025-01-05')
    expect(dailySeed('2025-01-05')).toBe('sandwall-2025-01-05')
  })
})

describe('generator', () => {
  it('same date gives an identical board; different dates differ', () => {
    expect(getDailyPuzzle('2025-06-15')).toEqual(getDailyPuzzle('2025-06-15'))
    for (let i = 0; i < DATES.length - 1; i += 10) {
      expect(getDailyPuzzle(DATES[i]).tiles).not.toEqual(getDailyPuzzle(DATES[i + 1]).tiles)
    }
  })

  it('the hand-made fallback board is itself valid', () => {
    expect(evaluateBoard([...FALLBACK_BOARD], 0, true)).not.toBeNull()
  })

  describe('365 consecutive dates', () => {
    const puzzles = DATES.map((d) => ({ date: d, puzzle: generatePuzzle(dailySeed(d)) }))

    it('almost never needs the fallback', () => {
      const fallbacks = puzzles.filter((p) => p.puzzle.usedFallback).length
      expect(fallbacks).toBeLessThanOrEqual(3)
    })

    it.each(puzzles.map((p) => [p.date, p.puzzle] as const))('%s meets every constraint', (_date, puzzle) => {
      const { tiles, budget, solution, castleOnlySize } = puzzle
      expect(tiles).toHaveLength(COLS * ROWS)

      // Row 0 is sea, and sea appears nowhere else.
      expect(tiles.slice(0, COLS).every((t) => t === 'sea')).toBe(true)
      expect(indicesOf(tiles, 'sea')).toHaveLength(COLS)

      // Exactly one castle (rows 5-8) and three shells (rows 2-8).
      const castles = indicesOf(tiles, 'castle')
      const shells = indicesOf(tiles, 'shell')
      expect(castles).toHaveLength(1)
      expect(shells).toHaveLength(3)
      expect(rowOf(castles[0])).toBeGreaterThanOrEqual(5)
      shells.forEach((s) => expect(rowOf(s)).toBeGreaterThanOrEqual(2))

      // ~10-18% rocks among non-sea tiles.
      const rockShare = indicesOf(tiles, 'rock').length / (COLS * (ROWS - 1))
      expect(rockShare).toBeGreaterThanOrEqual(0.1)
      expect(rockShare).toBeLessThanOrEqual(0.18)

      // Water reaches castle and every shell when nothing is bagged.
      const open = flood(tiles, [])
      expect(open.castleFlooded).toBe(true)
      expect(open.dryShells).toBe(0)

      // Budget equals the full cut, which is in range, and beats the castle-only cut.
      expect(budget).toBeGreaterThanOrEqual(MIN_BUDGET)
      expect(budget).toBeLessThanOrEqual(MAX_BUDGET)
      expect(solveFull(tiles).size).toBe(budget)
      expect(solution).toHaveLength(budget)
      expect(castleOnlySize).toBeLessThan(budget)
      expect(solveCastleOnly(tiles).size).toBe(castleOnlySize)

      // The solver's wall really keeps castle + all shells dry, and only uses sand.
      solution.forEach((i) => expect(tiles[i]).toBe('sand'))
      const walled = flood(tiles, solution)
      expect(walled.castleFlooded).toBe(false)
      expect(walled.dryShells).toBe(3)
    })
  })
})

describe('solver on a hand-made board', () => {
  // Castle sits at the end of a 1-wide corridor (castle-only wall = 1 bag),
  // while the shell is in the open with 3 wet neighbours (full wall = 1 + 3 bags).
  const tiles: Tile[] = parseBoard([
    '~~~~~~~',
    '.......',
    '.S.....',
    '#####.#',
    '#####.#',
    '#####C#',
    '#######',
    '#######',
    '#######',
  ])

  it('finds a smaller castle-only cut than the full cut', () => {
    const full = solveFull(tiles)
    const castle = solveCastleOnly(tiles)
    expect(castle.size).toBe(1)
    expect(full.size).toBe(4)
    expect(flood(tiles, castle.cells).castleFlooded).toBe(false)
    expect(flood(tiles, castle.cells).dryShells).toBe(0)
    expect(flood(tiles, full.cells).dryShells).toBe(1)
  })
})
