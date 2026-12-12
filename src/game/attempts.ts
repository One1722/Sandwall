export const MAX_ATTEMPTS = 3
export const SHELL_COUNT = 3

/** Outcome of one tide release. `shells` is only meaningful when the castle was saved. */
export interface AttemptResult {
  saved: boolean
  shells: number
}

/** washed (-1) < saved with 0 shells < ... < saved with 3 shells (3). */
export const attemptScore = (a: AttemptResult) => (a.saved ? a.shells : -1)

export const isPerfect = (a: AttemptResult) => a.saved && a.shells === SHELL_COUNT

export function bestAttempt(attempts: readonly AttemptResult[]): AttemptResult | null {
  let best: AttemptResult | null = null
  for (const a of attempts) {
    if (best === null || attemptScore(a) > attemptScore(best)) best = a
  }
  return best
}

/** The daily ends on a perfect run or after the last attempt. */
export const isDailyOver = (attempts: readonly AttemptResult[]) =>
  attempts.length >= MAX_ATTEMPTS || attempts.some(isPerfect)
