import { buildShareText } from '../game/share'
import { ShareButton } from './ShareButton'
import { MAX_ATTEMPTS, SHELL_COUNT, attemptScore, bestAttempt, isPerfect, type AttemptResult } from '../game/attempts'

interface Props {
  attempts: readonly AttemptResult[]
  puzzleNo: number
  over: boolean
  revealed: boolean
  budget: number
  onRebuild: () => void
  onReveal: () => void
  onStats: () => void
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

export function ResultPanel({ attempts, puzzleNo, over, revealed, budget, onRebuild, onReveal, onStats }: Props) {
  const last = attempts[attempts.length - 1]
  const best = bestAttempt(attempts)
  if (!last || !best) return null

  return (
    <section aria-live="polite" className="flex flex-col gap-2 rounded-xl bg-sand/50 p-3 text-center">
      <h2 className="text-xl font-extrabold">{headline(last)}</h2>
      <p className="text-sm text-ink/80">{detail(last)}</p>

      {!over ? (
        <>
          <p className="text-sm text-ink/60">
            Attempt {attempts.length} of {MAX_ATTEMPTS} used
          </p>
          <button type="button" onClick={onRebuild} className={secondary}>
            Rebuild
          </button>
        </>
      ) : (
        <>
          <p className="text-sm font-bold">
            Today's best: {attemptScore(best) < 0 ? 'washed away' : `castle saved, ${best.shells}/${SHELL_COUNT} shells`}
          </p>
          {revealed ? (
            <p className="text-sm text-ink/70">A perfect wall needs {budget} bags: see the dashed outlines.</p>
          ) : (
            <button type="button" onClick={onReveal} className={secondary}>
              Reveal a perfect wall
            </button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={onStats} className={secondary}>
              Stats
            </button>
            <ShareButton text={buildShareText(puzzleNo, attempts)} className={secondary} />
          </div>
        </>
      )}
    </section>
  )
}
