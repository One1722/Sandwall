import { attemptScore, bestAttempt, isDailyOver, type AttemptResult } from '../game/attempts'
import { addDays } from '../game/daily'
import { getItem, setItem } from './storage'

/** Best result per finished daily: date -> score (-1 washed, 0..3 shells). */
export type History = Record<string, number>

const KEY = 'stats:history'

export function loadHistory(): History {
  const raw = getItem<History>(KEY)
  const out: History = {}
  if (typeof raw !== 'object' || raw === null) return out
  for (const [date, score] of Object.entries(raw)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isInteger(score) && score >= -1 && score <= 3) out[date] = score
  }
  return out
}

/** Record a finished daily (idempotent). Does nothing while attempts remain. */
export function recordDaily(date: string, attempts: readonly AttemptResult[]) {
  const best = bestAttempt(attempts)
  if (!best || !isDailyOver(attempts)) return
  setItem(KEY, { ...loadHistory(), [date]: attemptScore(best) })
}

export interface Stats {
  played: number
  savedPct: number
  perfect: number
  streak: number
  maxStreak: number
  /** Days per best result: [washed, 0, 1, 2, 3 shells]. */
  distribution: number[]
}

export function computeStats(history: History, today: string): Stats {
  const dates = Object.keys(history).sort()
  const distribution = [0, 0, 0, 0, 0]
  let saved = 0
  let maxStreak = 0
  let run = 0
  let prev = ''
  for (const d of dates) {
    const score = history[d]
    distribution[score + 1]++
    if (score >= 0) {
      saved++
      run = prev && addDays(prev, 1) === d ? run + 1 : 1
    } else {
      run = 0
    }
    maxStreak = Math.max(maxStreak, run)
    prev = d
  }

  // Current streak: back from today (or yesterday, if today's daily isn't finished yet).
  let d = today in history ? today : addDays(today, -1)
  let streak = 0
  while (history[d] >= 0) {
    streak++
    d = addDays(d, -1)
  }

  return {
    played: dates.length,
    savedPct: dates.length ? Math.round((saved / dates.length) * 100) : 0,
    perfect: distribution[4],
    streak,
    maxStreak,
    distribution,
  }
}

