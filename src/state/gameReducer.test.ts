import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MAX_ATTEMPTS } from '../game/attempts'
import { indicesOf } from '../game/board'
import { clearMemoryFallback } from './storage'
import { canReveal, ghostCells, initGame, initPractice, reducer, saveGame, savedBestScore, type Action, type GameState } from './gameReducer'

// Minimal in-memory localStorage so persistence can be tested under node.
function stubStorage() {
  clearMemoryFallback()
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  })
  return data
}

const DATE = '2025-06-15'
const run = (s: GameState, ...actions: Action[]) => actions.reduce(reducer, s)
const sandOnly = (s: GameState) => indicesOf(s.puzzle.tiles, 'sand')

beforeEach(() => {
  stubStorage()
})

describe('building', () => {
  it('toggles bags on sand only and stops at the budget with a shake', () => {
    let s = initGame(DATE)
    const sand = sandOnly(s)
    const rock = s.puzzle.tiles.findIndex((t) => t === 'rock')
    expect(run(s, { type: 'toggle', index: rock }).bags).toEqual([])

    s = run(s, { type: 'toggle', index: sand[0] })
    expect(s.bags).toEqual([sand[0]])
    s = run(s, { type: 'toggle', index: sand[0] })
    expect(s.bags).toEqual([])

    for (let i = 0; i < s.puzzle.budget; i++) s = run(s, { type: 'toggle', index: sand[i] })
    expect(s.bags).toHaveLength(s.puzzle.budget)
    const full = run(s, { type: 'toggle', index: sand[s.puzzle.budget] })
    expect(full.bags).toHaveLength(s.puzzle.budget)
    expect(full.shakeKey).toBe(s.shakeKey + 1)
  })
})

describe('attempts', () => {
  it('a washed attempt leads to result, and Rebuild keeps the bags', () => {
    let s = run(initGame(DATE), { type: 'toggle', index: sandOnly(initGame(DATE))[0] })
    s = run(s, { type: 'release' })
    expect(s.phase).toBe('flooding')
    expect(s.attempts).toHaveLength(1)
    // Ignored while flooding.
    expect(run(s, { type: 'rebuild' }).phase).toBe('flooding')
    s = run(s, { type: 'floodDone' })
    expect(s.phase).toBe('result')
    s = run(s, { type: 'rebuild' })
    expect(s.phase).toBe('building')
    expect(s.bags).toHaveLength(1)
  })

  it('a perfect wall ends the daily immediately', () => {
    const start = initGame(DATE)
    let s = run(start, ...start.puzzle.solution.map((index): Action => ({ type: 'toggle', index })))
    s = run(s, { type: 'release' }, { type: 'floodDone' })
    expect(s.attempts).toEqual([{ saved: true, shells: 3 }])
    expect(s.phase).toBe('done')
  })

  it('ends after the third attempt and only then allows the reveal', () => {
    let s = initGame(DATE)
    expect(run(s, { type: 'reveal' }).revealed).toBe(false)
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      s = run(s, { type: 'release' }, { type: 'floodDone' })
      if (i < MAX_ATTEMPTS - 1) s = run(s, { type: 'rebuild' })
    }
    expect(s.phase).toBe('done')
    expect(s.attempts).toHaveLength(MAX_ATTEMPTS)
    expect(run(s, { type: 'release' }).attempts).toHaveLength(MAX_ATTEMPTS)
    expect(run(s, { type: 'reveal' }).revealed).toBe(true)
  })
})

describe('spoiler guardrail', () => {
  it('never reveals or outlines the solution while attempts remain', () => {
    let s = initGame(DATE)
    for (const attempt of [1, 2]) {
      s = run(s, { type: 'release' }, { type: 'floodDone' })
      expect(s.attempts).toHaveLength(attempt)
      expect(s.phase).toBe('result')
      expect(canReveal(s)).toBe(false)
      expect(run(s, { type: 'reveal' }).revealed).toBe(false)
      // Even a forced flag can't leak the outlines.
      expect(ghostCells({ ...s, revealed: true })).toEqual([])
      s = run(s, { type: 'rebuild' })
      expect(ghostCells({ ...s, revealed: true })).toEqual([])
    }
  })

  it('outlines the solution only after the reveal, once the daily is over', () => {
    let s = initGame(DATE)
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      s = run(s, { type: 'release' }, { type: 'floodDone' })
      if (i < MAX_ATTEMPTS - 1) s = run(s, { type: 'rebuild' })
    }
    expect(canReveal(s)).toBe(true)
    expect(ghostCells(s)).toEqual([]) // not shown until the player asks
    expect(ghostCells(run(s, { type: 'reveal' }))).toEqual(s.puzzle.solution)
  })

  it('a stored reveal flag is ignored when attempts remain', () => {
    const data = stubStorage()
    data.set(
      `sandwall:v1:daily:${DATE}`,
      JSON.stringify({ bags: [], attempts: [{ saved: false, shells: 0 }], phase: 'result', revealed: true }),
    )
    const s = initGame(DATE)
    expect(s.revealed).toBe(false)
    expect(ghostCells(s)).toEqual([])
  })
})

describe('persistence', () => {
  it('restores bags, attempts and phase after a refresh', () => {
    const start = initGame(DATE)
    const sand = sandOnly(start)
    const s = run(start, { type: 'toggle', index: sand[0] }, { type: 'release' }, { type: 'floodDone' })
    saveGame(s)
    const restored = initGame(DATE)
    expect(restored.phase).toBe('result')
    expect(restored.bags).toEqual(s.bags)
    expect(restored.attempts).toEqual(s.attempts)
  })

  it('a refresh mid-flood lands on the result without losing the attempt', () => {
    const s = run(initGame(DATE), { type: 'release' })
    saveGame(s)
    const restored = initGame(DATE)
    expect(restored.phase).toBe('result')
    expect(restored.attempts).toHaveLength(1)
  })

  it('ignores corrupt or mismatching saved data', () => {
    const data = stubStorage()
    data.set(`sandwall:v1:daily:${DATE}`, '{not json')
    expect(initGame(DATE).bags).toEqual([])
    data.set(`sandwall:v1:daily:${DATE}`, JSON.stringify({ bags: [0], attempts: [], phase: 'building', revealed: false }))
    expect(initGame(DATE).bags).toEqual([]) // index 0 is sea, not sand
  })

  it('does not throw when storage is unavailable', () => {
    vi.stubGlobal('localStorage', undefined)
    expect(() => saveGame(initGame(DATE))).not.toThrow()
    expect(initGame(DATE).phase).toBe('building')
  })
})

describe('archive and practice modes', () => {
  it('archive saves under its own key and leaves the daily untouched', () => {
    const data = stubStorage()
    const s = initGame(DATE, 'archive')
    saveGame(s)
    expect([...data.keys()]).toEqual(['sandwall:v1:archive:' + DATE])
    expect(initGame(DATE).attempts).toEqual([])
  })

  it('archive follows the 3-attempt rules, practice never ends and never saves', () => {
    const data = stubStorage()
    let a = initGame(DATE, 'archive')
    let p = initPractice(DATE, a.puzzle)
    for (let i = 0; i < 4; i++) {
      p = run(p, { type: 'release' }, { type: 'floodDone' }, { type: 'rebuild' })
      a = run(a, { type: 'release' }, { type: 'floodDone' }, { type: 'rebuild' })
    }
    expect(a.attempts).toHaveLength(3) // archive stops after 3 (rebuild is refused once over)
    expect(a.phase).toBe('done')
    expect(p.phase).toBe('building')
    expect(p.attempts).toHaveLength(4)
    expect(canReveal(p)).toBe(false)
    saveGame(p)
    expect(data.size).toBe(0)
  })

  it('savedBestScore reads the best saved attempt', () => {
    stubStorage()
    expect(savedBestScore('archive', DATE)).toBeNull()
    const s = run(initGame(DATE, 'archive'), { type: 'release' })
    saveGame(s)
    expect(savedBestScore('archive', DATE)).toBe(s.attempts[0].saved ? s.attempts[0].shells : -1)
    expect(savedBestScore('daily', DATE)).toBeNull()
  })
})
