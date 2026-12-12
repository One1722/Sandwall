import { MAX_ATTEMPTS, SHELL_COUNT, isDailyOver, type AttemptResult } from '../game/attempts'
import { getDailyPuzzle } from '../game/daily'
import { flood, toAttempt } from '../game/flood'
import type { Puzzle } from '../game/generator'
import { getItem, setItem } from './storage'

export type Phase = 'building' | 'flooding' | 'result' | 'done'

export interface GameState {
  date: string
  puzzle: Puzzle
  phase: Phase
  /** Indices of sand tiles that hold a sandbag. */
  bags: number[]
  /** Finished attempts. The latest one is recorded the moment the tide is released. */
  attempts: AttemptResult[]
  /** Perfect wall ghost-outlined (only after the daily is over). */
  revealed: boolean
  /** Bumped when the player tries to exceed the budget; the counter shakes on change. */
  shakeKey: number
}

export type Action =
  | { type: 'toggle'; index: number }
  | { type: 'release' }
  | { type: 'floodDone' }
  | { type: 'rebuild' }
  | { type: 'reveal' }
  | { type: 'newDay'; state: GameState }

/* ---------- persistence ---------- */

interface SavedDaily {
  bags: number[]
  attempts: AttemptResult[]
  phase: Phase
  revealed: boolean
}

const dailyKey = (date: string) => `daily:${date}`

export function saveDaily(s: GameState) {
  const saved: SavedDaily = { bags: s.bags, attempts: s.attempts, phase: s.phase, revealed: s.revealed }
  setItem(dailyKey(s.date), saved)
}

const isAttempt = (a: unknown): a is AttemptResult => {
  const x = a as AttemptResult
  return (
    typeof x === 'object' && x !== null && typeof x.saved === 'boolean' &&
    Number.isInteger(x.shells) && x.shells >= 0 && x.shells <= SHELL_COUNT
  )
}

/** Accept stored data only if it makes sense for today's puzzle; otherwise start fresh. */
function readSaved(date: string, puzzle: Puzzle): SavedDaily | null {
  const s = getItem<SavedDaily>(dailyKey(date))
  if (!s || !Array.isArray(s.bags) || !Array.isArray(s.attempts)) return null
  const bagsOk =
    s.bags.length <= puzzle.budget &&
    new Set(s.bags).size === s.bags.length &&
    s.bags.every((i) => puzzle.tiles[i] === 'sand')
  const attemptsOk = s.attempts.length <= MAX_ATTEMPTS && s.attempts.every(isAttempt)
  return bagsOk && attemptsOk ? s : null
}

/** Build the state for a date, restoring saved progress exactly if there is any. */
export function initGame(date: string): GameState {
  const puzzle = getDailyPuzzle(date)
  const base: GameState = { date, puzzle, phase: 'building', bags: [], attempts: [], revealed: false, shakeKey: 0 }
  const saved = readSaved(date, puzzle)
  if (!saved) return base

  let phase: Phase = 'building'
  if (isDailyOver(saved.attempts)) phase = 'done'
  else if (saved.attempts.length > 0 && saved.phase !== 'building') phase = 'result' // a refresh mid-flood skips the animation

  return {
    ...base,
    phase,
    bags: saved.bags,
    attempts: saved.attempts,
    revealed: phase === 'done' && saved.revealed === true,
  }
}

/* ---------- spoiler guardrail ---------- */

/** The solution may only be shown once the daily is over (perfect, or all attempts used), never while attempts remain. */
export const canReveal = (s: GameState) => s.phase === 'done' && isDailyOver(s.attempts)

/** Cells to ghost-outline on the board. Empty unless the reveal is both requested and allowed. */
export const ghostCells = (s: GameState): number[] => (s.revealed && canReveal(s) ? s.puzzle.solution : [])

/* ---------- reducer ---------- */

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'toggle': {
      if (state.phase !== 'building' || state.puzzle.tiles[action.index] !== 'sand') return state
      if (state.bags.includes(action.index)) {
        return { ...state, bags: state.bags.filter((i) => i !== action.index) }
      }
      if (state.bags.length >= state.puzzle.budget) return { ...state, shakeKey: state.shakeKey + 1 }
      return { ...state, bags: [...state.bags, action.index] }
    }
    case 'release': {
      if (state.phase !== 'building') return state
      const result = toAttempt(flood(state.puzzle.tiles, state.bags))
      return { ...state, phase: 'flooding', attempts: [...state.attempts, result] }
    }
    case 'floodDone':
      if (state.phase !== 'flooding') return state
      return { ...state, phase: isDailyOver(state.attempts) ? 'done' : 'result' }
    case 'rebuild':
      return state.phase === 'result' ? { ...state, phase: 'building' } : state
    case 'reveal':
      return canReveal(state) ? { ...state, revealed: true } : state
    case 'newDay':
      return action.state
  }
}
