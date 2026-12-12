import { CONFIG } from '../config'
import { SHELL_COUNT, type AttemptResult } from './attempts'

/** One spoiler-free line per attempt: 🌊 washed away, or 🏰 plus a 🐚 / ⬜ per shell. */
export function attemptLine(a: AttemptResult): string {
  if (!a.saved) return '🌊'
  return '🏰' + '🐚'.repeat(a.shells) + '⬜'.repeat(SHELL_COUNT - a.shells)
}

export function buildShareText(puzzleNo: number, attempts: readonly AttemptResult[]): string {
  return [
    `${CONFIG.GAME_NAME} #${puzzleNo}`,
    ...attempts.map((a, i) => `Try ${i + 1}: ${attemptLine(a)}`),
    CONFIG.SITE_URL.replace(/^https?:\/\//, ''),
  ].join('\n')
}
