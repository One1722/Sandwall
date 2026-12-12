import { useEffect, useState } from 'react'
import { localDateString } from '../game/daily'
import { generatePuzzle } from '../game/generator'
import { canPlayPractice, consumePractice, useEntitlements } from '../state/entitlements'
import { initPractice } from '../state/gameReducer'
import { useGame } from '../state/useGame'
import { GameScreen } from './GameScreen'
import type { PassTab } from './PassModal'

const freeSeed = (date: string) => `sandwall-practice-${date}`

/** Pass holders' "New board": a random seed from the browser's crypto source. */
function randomSeed() {
  const [a, b] = crypto.getRandomValues(new Uint32Array(2))
  return `sandwall-practice-r${a.toString(36)}${b.toString(36)}`
}

const primary =
  'h-12 w-full rounded-2xl bg-sea-deep text-base font-extrabold text-white shadow-[0_3px_0_#3a86a3] active:translate-y-0.5'

function PracticeBadge() {
  return (
    <div className="glass flex items-center gap-3 rounded-2xl px-4 py-2">
      <span className="rounded-full bg-gold px-3 py-0.5 text-sm font-extrabold">Practice</span>
      <span className="text-sm text-ink/80">Unlimited retries. Doesn't count toward your streak.</span>
    </div>
  )
}

function PracticePlay({ date, seed, onNewBoard }: { date: string; seed: string; onNewBoard?: () => void }) {
  const { hasPass } = useEntitlements()
  const game = useGame(() => initPractice(date, generatePuzzle(seed)))
  const released = game.state.attempts.length > 0

  // The free daily practice is used up the first time the tide is released on it.
  useEffect(() => {
    if (released && !hasPass && seed === freeSeed(date)) consumePractice(date)
  }, [released, hasPass, seed, date])

  return (
    <GameScreen
      game={game}
      top={<PracticeBadge />}
      bottom={
        onNewBoard && (
          <button type="button" onClick={onNewBoard} className={primary}>
            New board
          </button>
        )
      }
    />
  )
}

export function PracticeView({ onOpenPass }: { onOpenPass: (tab: PassTab) => void }) {
  const { hasPass } = useEntitlements()
  const [date] = useState(localDateString)
  const [seed, setSeed] = useState(() => freeSeed(date))
  // Decided once, when the tab opens: releasing the tide uses up today's board but you keep playing it.
  const [locked] = useState(() => !canPlayPractice(date))

  if (locked && !hasPass) {
    return (
      <div className="glass flex flex-col gap-3 rounded-2xl p-5 text-center">
        <PracticeBadge />
        <h2 className="text-xl font-extrabold">See you tomorrow!</h2>
        <p className="text-ink/80">Today's free practice is used. Come back tomorrow, or get the Unlimited Pass.</p>
        <button type="button" onClick={() => onOpenPass('get')} className={primary}>
          Get the Unlimited Pass
        </button>
        <button type="button" onClick={() => onOpenPass('key')} className="h-11 text-sm font-bold text-ink/70 underline">
          I already have a key
        </button>
      </div>
    )
  }

  return <PracticePlay key={seed} date={date} seed={seed} onNewBoard={hasPass ? () => setSeed(randomSeed()) : undefined} />
}
