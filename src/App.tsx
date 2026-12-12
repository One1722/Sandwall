import { useEffect, useRef, useState } from 'react'
import { ArchiveView } from './components/ArchiveView'
import { Backdrop } from './components/Backdrop'
import { GameScreen } from './components/GameScreen'
import { Header } from './components/Header'
import { HowToPlay } from './components/HowToPlay'
import { NavTabs, type View } from './components/NavTabs'
import { PassModal, type PassTab } from './components/PassModal'
import { PracticeView } from './components/PracticeView'
import { StatsModal } from './components/StatsModal'
import { localDateString, puzzleNumber } from './game/daily'
import { isMuted, setMuted } from './lib/audio'
import { useEntitlements } from './state/entitlements'
import { initGame } from './state/gameReducer'
import { getItem, setItem } from './state/storage'
import { useGame } from './state/useGame'

// Column width: max-w-md (28rem) on desktop, but on short screens shrink it so the whole board
// (7 columns x 9 rows) still fits the viewport height. Never below 22rem, which keeps tiles >= 44px on a 360px phone.
// (23rem = header + tabs + controls + gaps; 1.5rem = the page's px-3 padding on both sides.)
const COLUMN_MAX_WIDTH = 'min(28rem, max(22rem, calc((100dvh - 23rem) * 7 / 9 + 1.5rem)))'

type ModalName = 'help' | 'stats' | null
interface PassOpen {
  tab: PassTab
  notice?: string
}

// Read once at load: Lemon Squeezy's confirmation redirect is {SITE_URL}/?purchased=1.
const RETURNED_FROM_CHECKOUT = new URLSearchParams(location.search).get('purchased') === '1'

// Views are mirrored in the URL hash (#practice, #archive) so the back button works. No router.
const viewFromHash = (): View => {
  const h = location.hash.slice(1)
  return h === 'practice' || h === 'archive' ? h : 'daily'
}

export default function App() {
  // The daily lives here (not in its view) so the stats modal and midnight rollover work from any tab.
  const daily = useGame(() => initGame(localDateString()))
  const { phase, attempts, date } = daily.state
  const { hasPass } = useEntitlements()

  const [view, setView] = useState<View>(viewFromHash)
  const [modal, setModal] = useState<ModalName>(() =>
    getItem<boolean>('seenHowTo') || RETURNED_FROM_CHECKOUT ? null : 'help',
  )
  const [passOpen, setPassOpen] = useState<PassOpen | null>(() =>
    RETURNED_FROM_CHECKOUT ? { tab: 'key', notice: 'Thanks! Paste the license key from your receipt email.' } : null,
  )
  const [muted, setMutedState] = useState(isMuted)

  useEffect(() => {
    if (RETURNED_FROM_CHECKOUT) {
      const url = new URL(location.href)
      url.searchParams.delete('purchased')
      history.replaceState(null, '', url)
    }
    const onPop = () => setView(viewFromHash())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const go = (next: View) => {
    if (next === view) return
    setView(next)
    history.pushState(null, '', next === 'daily' ? location.pathname + location.search : `#${next}`)
  }

  // Open the stats ~1s after the daily ends (only when the player just watched it end).
  const prevPhase = useRef(phase)
  useEffect(() => {
    const was = prevPhase.current
    prevPhase.current = phase
    if (phase === 'done' && was === 'flooding' && view === 'daily') {
      const id = setTimeout(() => setModal('stats'), 1000)
      return () => clearTimeout(id)
    }
  }, [phase, view])

  const closeModal = () => {
    if (modal === 'help') setItem('seenHowTo', true)
    setModal(null)
  }

  const toggleMute = () => {
    setMuted(!muted)
    setMutedState(!muted)
  }

  const puzzleNo = puzzleNumber(date)
  const openPass = (tab: PassTab) => setPassOpen({ tab })
  const linkBtn = 'h-11 px-2 text-xs font-bold text-ink/70 underline'

  return (
    <>
      <Backdrop />
      <main className="flex min-h-dvh w-full items-center justify-center px-3 py-3 sm:py-5">
        <div className="flex w-full flex-col gap-3" style={{ maxWidth: COLUMN_MAX_WIDTH }}>
          <Header
            badge={view === 'daily' ? `#${puzzleNo}` : view === 'practice' ? 'Practice' : 'Archive'}
            pass={hasPass}
            onPass={() => openPass('key')}
            muted={muted}
            onHelp={() => setModal('help')}
            onStats={() => setModal('stats')}
            onToggleMute={toggleMute}
          />
          <NavTabs view={view} onChange={go} />

          {view === 'daily' && (
            <GameScreen game={daily} puzzleNo={puzzleNo} onStats={() => setModal('stats')} />
          )}
          {view === 'practice' && <PracticeView onOpenPass={openPass} />}
          {view === 'archive' && <ArchiveView today={date} onOpenPass={openPass} />}

          {!hasPass && (
            <footer className="flex justify-center">
              <button type="button" onClick={() => openPass('get')} className={linkBtn}>
                Unlimited Pass
              </button>
              <button type="button" onClick={() => openPass('key')} className={linkBtn}>
                Restore Pass
              </button>
            </footer>
          )}
        </div>
      </main>

      {modal === 'help' && <HowToPlay onClose={closeModal} />}
      {modal === 'stats' && (
        <StatsModal date={date} puzzleNo={puzzleNo} attempts={attempts} over={phase === 'done'} onClose={closeModal} />
      )}
      {passOpen && <PassModal tab={passOpen.tab} notice={passOpen.notice} onClose={() => setPassOpen(null)} />}
    </>
  )
}
