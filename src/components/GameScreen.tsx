import type { ReactNode } from 'react'
import { isPerfect } from '../game/attempts'
import { play } from '../lib/audio'
import { haptic } from '../lib/haptics'
import { useEntitlements } from '../state/entitlements'
import { useFeedback } from '../state/useFeedback'
import type { useGame } from '../state/useGame'
import { AdSlot } from './AdSlot'
import { AttemptDots } from './AttemptDots'
import { BagCounter } from './BagCounter'
import { Board } from './Board'
import { Bubbles } from './Bubbles'
import { ResultPanel } from './ResultPanel'
import { TideButton } from './TideButton'

interface Props {
  game: ReturnType<typeof useGame>
  /** Shown above the board (practice badge, archive back button...). */
  top?: ReactNode
  /** Shown below the controls (e.g. "New board"). */
  bottom?: ReactNode
  /** Enables Share in the result panel (daily and archive). */
  puzzleNo?: number
  /** Enables Stats in the result panel (daily only). */
  onStats?: () => void
  bestLabel?: string
}

/** Board + controls + result for any game mode. The mode comes from `game.state.mode`. */
export function GameScreen({ game, top, bottom, puzzleNo, onStats, bestLabel }: Props) {
  const { state, flood, dispatch } = game
  const { phase, attempts, bags, puzzle, shakeKey, revealed, mode } = state
  const { hasPass } = useEntitlements()
  const celebrate = useFeedback(phase, attempts)
  const practice = mode === 'practice'

  const onTap = (index: number) => {
    if (bags.includes(index)) play('bagRemove')
    else if (bags.length >= puzzle.budget) play('noBags')
    else {
      play('bagPlace')
      haptic('bagPlace')
    }
    dispatch({ type: 'toggle', index })
  }

  const last = attempts[attempts.length - 1]
  const release = () => dispatch({ type: 'release' })

  // Spoken result for screen readers (a persistent region, so changes are announced).
  const announcement =
    (phase === 'result' || phase === 'done') && last
      ? last.saved
        ? `Castle saved with ${last.shells} ${last.shells === 1 ? 'shell' : 'shells'}`
        : 'Castle washed away'
      : ''

  // While the water is still rising, don't spoil the outcome in the attempt dots.
  const seenAttempts = phase === 'flooding' ? attempts.slice(0, -1) : attempts

  return (
    <>
      {celebrate && last && isPerfect(last) && phase !== 'flooding' && <Bubbles key={attempts.length} />}
      <p role="status" className="sr-only">
        {announcement}
      </p>
      {top}
      <Board
        state={state}
        flood={flood}
        celebrate={celebrate}
        goldFlag={hasPass}
        onTap={onTap}
        onRelease={release}
      />

      <div className="glass flex flex-col gap-3 rounded-2xl p-3">
        <BagCounter used={bags.length} budget={puzzle.budget} shakeKey={shakeKey} />
        {!practice && <AttemptDots attempts={seenAttempts} />}

        {(phase === 'building' || phase === 'flooding') && (
          <TideButton flooding={phase === 'flooding'} onClick={release} />
        )}
        {(phase === 'result' || phase === 'done') && (
          <ResultPanel
            attempts={attempts}
            practice={practice}
            puzzleNo={puzzleNo}
            onStats={onStats}
            bestLabel={bestLabel}
            over={phase === 'done'}
            revealed={revealed}
            budget={puzzle.budget}
            onRebuild={() => dispatch({ type: 'rebuild' })}
            onReveal={() => dispatch({ type: 'reveal' })}
          />
        )}
      </div>
      {phase === 'done' && <AdSlot id="result-below" />}
      {bottom}
    </>
  )
}
