import { useEffect, useRef, useState } from 'react'
import { AttemptDots } from './components/AttemptDots'
import { Backdrop } from './components/Backdrop'
import { BagCounter } from './components/BagCounter'
import { Board } from './components/Board'
import { Bubbles } from './components/Bubbles'
import { Header } from './components/Header'
import { HowToPlay } from './components/HowToPlay'
import { ResultPanel } from './components/ResultPanel'
import { StatsModal } from './components/StatsModal'
import { TideButton } from './components/TideButton'
import { isPerfect } from './game/attempts'
import { puzzleNumber } from './game/daily'
import { isMuted, play, setMuted } from './lib/audio'
import { haptic } from './lib/haptics'
import { getItem, setItem } from './state/storage'
import { useFeedback } from './state/useFeedback'
import { useGame } from './state/useGame'

// Column width: max-w-md (28rem) on desktop, but on short screens shrink it so the whole board
// (7 columns x 9 rows) still fits the viewport height. Never below 22rem, which keeps tiles >= 44px on a 360px phone.
// (19rem = header + controls + gaps; 1.5rem = the page's px-3 padding on both sides.)
const COLUMN_MAX_WIDTH = 'min(28rem, max(22rem, calc((100dvh - 19rem) * 7 / 9 + 1.5rem)))'

type ModalName = 'help' | 'stats' | null

export default function App() {
  const { state, flood, dispatch } = useGame()
  const { phase, attempts, bags, puzzle, date, shakeKey, revealed } = state
  const celebrate = useFeedback(phase, attempts)

  const [modal, setModal] = useState<ModalName>(() => (getItem<boolean>('seenHowTo') ? null : 'help'))
  const [muted, setMutedState] = useState(isMuted)

  // Open the stats ~1s after the daily ends (only when the player just watched it end).
  const prevPhase = useRef(phase)
  useEffect(() => {
    const was = prevPhase.current
    prevPhase.current = phase
    if (phase === 'done' && was === 'flooding') {
      const id = setTimeout(() => setModal('stats'), 1000)
      return () => clearTimeout(id)
    }
  }, [phase])

  const closeModal = () => {
    if (modal === 'help') setItem('seenHowTo', true)
    setModal(null)
  }

  const toggleMute = () => {
    setMuted(!muted)
    setMutedState(!muted)
  }

  const onTap = (index: number) => {
    if (bags.includes(index)) play('bagRemove')
    else if (bags.length >= puzzle.budget) play('noBags')
    else {
      play('bagPlace')
      haptic('bagPlace')
    }
    dispatch({ type: 'toggle', index })
  }

  // While the water is still rising, don't spoil the outcome in the attempt dots.
  const seenAttempts = phase === 'flooding' ? attempts.slice(0, -1) : attempts
  const puzzleNo = puzzleNumber(date)
  const last = attempts[attempts.length - 1]

  return (
    <>
      <Backdrop />
      {celebrate && last && isPerfect(last) && phase !== 'flooding' && <Bubbles key={attempts.length} />}
      <main className="flex min-h-dvh w-full items-center justify-center px-3 py-3 sm:py-5">
        <div className="flex w-full flex-col gap-3" style={{ maxWidth: COLUMN_MAX_WIDTH }}>
          <Header
            puzzleNo={puzzleNo}
            muted={muted}
            onHelp={() => setModal('help')}
            onStats={() => setModal('stats')}
            onToggleMute={toggleMute}
          />

          <Board state={state} flood={flood} celebrate={celebrate} onTap={onTap} />

          <div className="glass flex flex-col gap-3 rounded-2xl p-3">
            <BagCounter used={bags.length} budget={puzzle.budget} shakeKey={shakeKey} />
            <AttemptDots attempts={seenAttempts} />

            {(phase === 'building' || phase === 'flooding') && (
              <TideButton flooding={phase === 'flooding'} onClick={() => dispatch({ type: 'release' })} />
            )}
            {(phase === 'result' || phase === 'done') && (
              <ResultPanel
                attempts={attempts}
                puzzleNo={puzzleNo}
                over={phase === 'done'}
                revealed={revealed}
                budget={puzzle.budget}
                onRebuild={() => dispatch({ type: 'rebuild' })}
                onReveal={() => dispatch({ type: 'reveal' })}
                onStats={() => setModal('stats')}
              />
            )}
          </div>
        </div>
      </main>

      {modal === 'help' && <HowToPlay onClose={closeModal} />}
      {modal === 'stats' && (
        <StatsModal date={date} puzzleNo={puzzleNo} attempts={attempts} over={phase === 'done'} onClose={closeModal} />
      )}
    </>
  )
}
