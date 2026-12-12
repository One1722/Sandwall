import { useMemo, useState } from 'react'
import { CONFIG } from '../config'
import { addDays, daysBetween, puzzleNumber } from '../game/daily'
import { scoreEmoji } from '../game/share'
import { useEntitlements } from '../state/entitlements'
import { initGame, savedBestScore } from '../state/gameReducer'
import { loadHistory } from '../state/stats'
import { useGame } from '../state/useGame'
import { AdSlot } from './AdSlot'
import { GameScreen } from './GameScreen'
import { LockIcon } from './icons'
import type { PassTab } from './PassModal'

const label = (date: string) => {
  const [y, m, d] = date.split('-').map(Number)
  const day = new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: '2-digit' })
  return `#${puzzleNumber(date)} · ${day}`
}

/** Best result across the daily and archive saves for a date; null if never played. */
function bestFor(date: string, history: Record<string, number>): number | null {
  const scores = [history[date], savedBestScore('daily', date), savedBestScore('archive', date)].filter(
    (s): s is number => typeof s === 'number',
  )
  return scores.length ? Math.max(...scores) : null
}

function ArchiveList({ today, onPick }: { today: string; onPick: (date: string) => void }) {
  const { hasPass } = useEntitlements()
  // Read when the list opens (it remounts after each archive game, so results stay fresh).
  const rows = useMemo(() => {
    const history = loadHistory()
    const count = Math.max(0, daysBetween(CONFIG.LAUNCH_DATE, today)) // every day before today, back to puzzle #1
    return Array.from({ length: count }, (_, i) => {
      const date = addDays(today, -(i + 1))
      return { date, score: bestFor(date, history) }
    })
  }, [today])

  return (
    <>
      <section className="glass flex flex-col gap-2 rounded-2xl p-3">
        <h2 className="px-1 text-lg font-extrabold">Archive</h2>
        {!hasPass && <p className="px-1 text-sm text-ink/80">Play every past puzzle with the Unlimited Pass.</p>}
        {rows.length === 0 ? (
          <p className="rounded-xl bg-sand/50 p-3 text-center text-sm">No past puzzles yet. Check back tomorrow!</p>
        ) : (
          <ul className="flex max-h-[60dvh] flex-col gap-1 overflow-y-auto">
            {rows.map(({ date, score }, i) => (
              <li key={date}>
                {(i === 0 || date.slice(0, 4) !== rows[i - 1].date.slice(0, 4)) && (
                  <h3 className="px-1 pt-1 pb-0.5 text-xs font-extrabold text-ink/80">{date.slice(0, 4)}</h3>
                )}
                <button
                  type="button"
                  onClick={() => onPick(date)}
                  className="flex h-12 w-full items-center justify-between rounded-xl bg-sand/50 px-3 text-left font-bold active:bg-sand"
                >
                  <span>{label(date)}</span>
                  <span className="flex items-center gap-2">
                    {score !== null && <span aria-label={score < 0 ? 'washed away' : `castle saved, ${score} shells`}>{scoreEmoji(score)}</span>}
                    {!hasPass && <LockIcon className="size-5 text-ink/80" aria-label="Locked" role="img" />}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <AdSlot id="archive-footer" />
    </>
  )
}

function ArchivePlay({ date, onBack }: { date: string; onBack: () => void }) {
  const game = useGame(() => initGame(date, 'archive'))
  return (
    <GameScreen
      game={game}
      puzzleNo={puzzleNumber(date)}
      bestLabel="Best"
      top={
        <div className="glass flex items-center gap-2 rounded-2xl py-1 pr-4 pl-1">
          <button type="button" onClick={onBack} className="h-11 rounded-xl px-3 font-extrabold text-sea-deep active:bg-sand">
            ← Archive
          </button>
          <span className="ml-auto font-extrabold">{label(date)}</span>
        </div>
      }
    />
  )
}

export function ArchiveView({ today, onOpenPass }: { today: string; onOpenPass: (tab: PassTab) => void }) {
  const { hasPass } = useEntitlements()
  const [selected, setSelected] = useState<string | null>(null)

  if (hasPass && selected) return <ArchivePlay key={selected} date={selected} onBack={() => setSelected(null)} />
  return <ArchiveList today={today} onPick={(date) => (hasPass ? setSelected(date) : onOpenPass('get'))} />
}
