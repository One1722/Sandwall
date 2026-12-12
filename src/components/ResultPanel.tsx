import { buildShareText } from '../game/share'
import { ShareButton } from './ShareButton'
import { MAX_ATTEMPTS, SHELL_COUNT, attemptScore, bestAttempt, isPerfect, type AttemptResult } from '../game/attempts'

interface Props {
  attempts: readonly AttemptResult[]
  /** Practice: unlimited retries, nothing to share, no daily summary. */
  practice?: boolean
  /** Enables Share (daily and archive). */
  puzzleNo?: number
  /** Enables the Stats button (daily only). */
  onStats?: () => void
  /** "Today's best" for the daily, "Best" for an archive puzzle. */
  bestLabel?: string
  over: boolean
  revealed: boolean
  budget: number
  onRebuild: () => void
  onReveal: () => void
}

function headline(a: AttemptResult): string {
  if (!a.saved) return 'Washed away!'
  if (isPerfect(a)) return 'Perfect wall!'
  return 'Castle saved!'
}

function detail(a: AttemptResult): string {
  if (!a.saved) return 'The tide reached your castle.'
  if (isPerfect(a)) return `Castle and all ${SHELL_COUNT} shells stayed dry.`
  return `${a.shells} of ${SHELL_COUNT} shells stayed dry.`
}

const secondary = 'h-12 w-full rounded-2xl bg-sand text-base font-bold shadow-[0_3px_0_#e2c99a] transition-transform active:translate-y-0.5'

export function ResultPanel({ attempts, practice, puzzleNo, onStats, bestLabel = "Today's best", over, revealed, budget, onRebuild, onReveal }: Props) {
  const last = attempts[attempts.length - 1]
  const best = bestAttempt(attempts)
  if (!last || !best) return null

  return (
    <section aria-live="polite" className="flex flex-col gap-2 rounded-xl bg-sand/50 p-3 text-center">
      <h2 className="text-xl font-extrabold">{headline(last)}</h2>
      <p className="text-sm text-ink/80">{detail(last)}</p>

      {!over ? (
        <>
          <p className="text-sm text-ink/80">
            {practice ? 'Practice: try as many times as you like.' : `Attempt ${attempts.length} of ${MAX_ATTEMPTS} used`}
          </p>
          <button type="button" onClick={onRebuild} className={secondary}>
            Rebuild
          </button>
        </>
      ) : (
        <>
          <p className="text-sm font-bold">
            {bestLabel}: {attemptScore(best) < 0 ? 'washed away' : `castle saved, ${best.shells}/${SHELL_COUNT} shells`}
          </p>
          {revealed ? (
            <p className="text-sm text-ink/80">A perfect wall needs {budget} bags: see the dashed outlines.</p>
          ) : (
            <button type="button" onClick={onReveal} className={secondary}>
              Reveal a perfect wall
            </button>
          )}
          {(onStats || puzzleNo !== undefined) && (
            <div className="grid grid-flow-col auto-cols-fr gap-2">
              {onStats && (
                <button type="button" onClick={onStats} className={secondary}>
                  Stats
                </button>
              )}
              {puzzleNo !== undefined && (
                <ShareButton text={buildShareText(puzzleNo, attempts)} className={secondary} />
              )}
            </div>
          )}
        </>
      )}
    </section>
  )
}
