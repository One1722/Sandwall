import { AttemptDots } from './components/AttemptDots'
import { Backdrop } from './components/Backdrop'
import { BagCounter } from './components/BagCounter'
import { Board } from './components/Board'
import { Header } from './components/Header'
import { ResultPanel } from './components/ResultPanel'
import { TideButton } from './components/TideButton'
import { puzzleNumber } from './game/daily'
import { useGame } from './state/useGame'

// Column width: max-w-md (28rem) on desktop, but on short screens shrink it so the whole board
// (7 columns x 9 rows) still fits the viewport height. Never below 22rem, which keeps tiles >= 44px on a 360px phone.
// (19rem = header + controls + gaps; 1.5rem = the page's px-3 padding on both sides.)
const COLUMN_MAX_WIDTH = 'min(28rem, max(22rem, calc((100dvh - 19rem) * 7 / 9 + 1.5rem)))'

export default function App() {
  const { state, flood, dispatch } = useGame()
  const { phase, attempts, bags, puzzle, date, shakeKey, revealed } = state

  // While the water is still rising, don't spoil the outcome in the attempt dots.
  const seenAttempts = phase === 'flooding' ? attempts.slice(0, -1) : attempts

  return (
    <>
      <Backdrop />
      <main className="flex min-h-dvh w-full items-center justify-center px-3 py-3 sm:py-5">
        <div className="flex w-full flex-col gap-3" style={{ maxWidth: COLUMN_MAX_WIDTH }}>
          <Header puzzleNo={puzzleNumber(date)} />

          <Board state={state} flood={flood} onTap={(index) => dispatch({ type: 'toggle', index })} />

          <div className="glass flex flex-col gap-3 rounded-2xl p-3">
            <BagCounter used={bags.length} budget={puzzle.budget} shakeKey={shakeKey} />
            <AttemptDots attempts={seenAttempts} />

            {(phase === 'building' || phase === 'flooding') && (
              <TideButton flooding={phase === 'flooding'} onClick={() => dispatch({ type: 'release' })} />
            )}
            {(phase === 'result' || phase === 'done') && (
              <ResultPanel
                attempts={attempts}
                over={phase === 'done'}
                revealed={revealed}
                budget={puzzle.budget}
                onRebuild={() => dispatch({ type: 'rebuild' })}
                onReveal={() => dispatch({ type: 'reveal' })}
              />
            )}
          </div>
        </div>
      </main>
    </>
  )
}
