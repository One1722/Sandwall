import { MAX_ATTEMPTS, SHELL_COUNT, attemptScore, bestAttempt, isDailyOver, type AttemptResult } from '../game/attempts'
import { getDailyPuzzle } from '../game/daily'
import { flood, toAttempt } from '../game/flood'
import type { Puzzle } from '../game/generator'
import { getItem, setItem } from './storage'

export type Phase = 'building' | 'flooding' | 'result' | 'done'

/** daily: today's puzzle. archive: a past daily (Unlimited Pass). practice: a free-standing board, unlimited retries. */
export type Mode = 'daily' | 'archive' | 'practice'

export interface GameState {
  mode: Mode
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

// Daily and archive progress live under separate keys, so archive play never touches the daily or its streak.
const saveKey = (mode: Mode, date: string) => `${mode === 'archive' ? 'archive' : 'daily'}:${date}`

/** Practice boards are not saved. */
export function saveGame(s: GameState) {
  if (s.mode === 'practice') return
  const saved: SavedDaily = { bags: s.bags, attempts: s.attempts, phase: s.phase, revealed: s.revealed }
  setItem(saveKey(s.mode, s.date), saved)
}

/** Practice never ends (unlimited retries); daily and archive end on a perfect or after the last attempt. */
export const isOver = (s: Pick<GameState, 'mode' | 'attempts'>) => s.mode !== 'practice' && isDailyOver(s.attempts)

const isAttempt = (a: unknown): a is AttemptResult => {
  const x = a as AttemptResult
  return (
    typeof x === 'object' && x !== null && typeof x.saved === 'boolean' &&
    Number.isInteger(x.shells) && x.shells >= 0 && x.shells <= SHELL_COUNT
  )
}

/** Accept stored data only if it makes sense for today's puzzle; otherwise start fresh. */
function readSaved(mode: Mode, date: string, puzzle: Puzzle): SavedDaily | null {
  const s = getItem<SavedDaily>(saveKey(mode, date))
  if (!s || !Array.isArray(s.bags) || !Array.isArray(s.attempts)) return null
  const bagsOk =
    s.bags.length <= puzzle.budget &&
    new Set(s.bags).size === s.bags.length &&
    s.bags.every((i) => puzzle.tiles[i] === 'sand')
  const attemptsOk = s.attempts.length <= MAX_ATTEMPTS && s.attempts.every(isAttempt)
  return bagsOk && attemptsOk ? s : null
}

/** A fresh practice board (nothing is saved or restored). */
export function initPractice(date: string, puzzle: Puzzle): GameState {
  return { mode: 'practice', date, puzzle, phase: 'building', bags: [], attempts: [], revealed: false, shakeKey: 0 }
}

/** Build the state for a date, restoring saved progress exactly if there is any. `archive` is a past daily. */
export function initGame(date: string, mode: 'daily' | 'archive' = 'daily'): GameState {
  const puzzle = getDailyPuzzle(date)
  const base: GameState = { ...initPractice(date, puzzle), mode }
  const saved = readSaved(mode, date, puzzle)
  if (!saved) return base

  let phase: Phase = 'building'
  if (isOver({ mode, attempts: saved.attempts })) phase = 'done'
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
export const canReveal = (s: GameState) => s.phase === 'done' && isOver(s)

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
      return { ...state, phase: isOver(state) ? 'done' : 'result' }
    case 'rebuild':
      return state.phase === 'result' ? { ...state, phase: 'building' } : state
    case 'reveal':
      return canReveal(state) ? { ...state, revealed: true } : state
    case 'newDay':
      return action.state
  }
}

/** Best score (-1 washed, 0..3 shells) saved for a date in daily or archive play; null if never played. */
export function savedBestScore(mode: 'daily' | 'archive', date: string): number | null {
  const s = getItem<SavedDaily>(saveKey(mode, date))
  if (!s || !Array.isArray(s.attempts)) return null
  const best = bestAttempt(s.attempts.filter(isAttempt))
  return best ? attemptScore(best) : null
}
