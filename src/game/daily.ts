import { CONFIG } from '../config'
import { generatePuzzle, type Puzzle } from './generator'

const pad = (n: number) => String(n).padStart(2, '0')

/** Local calendar date as YYYY-MM-DD. */
export function localDateString(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Whole calendar days from YYYY-MM-DD `a` to `b` (UTC maths, so DST can't skew it). */
export function daysBetween(a: string, b: string): number {
  const toUtc = (s: string) => {
    const [y, m, d] = s.split('-').map(Number)
    return Date.UTC(y, m - 1, d)
  }
  return Math.round((toUtc(b) - toUtc(a)) / 86_400_000)
}

/** Add (or subtract) calendar days to a YYYY-MM-DD string. */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number)
  const next = new Date(Date.UTC(y, m - 1, d + days))
  return `${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-${pad(next.getUTCDate())}`
}

/** Puzzle #1 is the launch date. */
export const puzzleNumber = (date: string, launch: string = CONFIG.LAUNCH_DATE) =>
  daysBetween(launch, date) + 1

export const dailySeed = (date: string) => `sandwall-${date}`

export const getDailyPuzzle = (date: string): Puzzle => generatePuzzle(dailySeed(date))

/** Milliseconds until the next local midnight. */
export function msUntilMidnight(now: Date = new Date()): number {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime()
}

/** HH:MM:SS */
export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map(pad).join(':')
}
