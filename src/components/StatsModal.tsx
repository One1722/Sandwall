import { useEffect, useMemo, useState } from 'react'
import { SHELL_COUNT, attemptScore, bestAttempt, type AttemptResult } from '../game/attempts'
import { formatCountdown, msUntilMidnight } from '../game/daily'
import { buildShareText } from '../game/share'
import { computeStats, loadHistory } from '../state/stats'
import { Modal } from './Modal'
import { ShareButton } from './ShareButton'

interface Props {
  date: string
  puzzleNo: number
  attempts: readonly AttemptResult[]
  over: boolean
  onClose: () => void
}

const LABELS = ['Washed', '0', '1', '2', '3']

function Countdown() {
  const [ms, setMs] = useState(msUntilMidnight)
  useEffect(() => {
    const id = setInterval(() => setMs(msUntilMidnight()), 1000)
    return () => clearInterval(id)
  }, [])
  return <span className="font-mono text-xl font-extrabold tabular-nums">{formatCountdown(ms)}</span>
}

const Stat = ({ value, label }: { value: string | number; label: string }) => (
  <div className="text-center">
    <div className="text-2xl font-extrabold">{value}</div>
    <div className="text-xs leading-tight text-ink/70">{label}</div>
  </div>
)

export function StatsModal({ date, puzzleNo, attempts, over, onClose }: Props) {
  // Read when opened: the daily is recorded the moment it ends, before this can be shown.
  const stats = useMemo(() => computeStats(loadHistory(), date), [date])
  const best = bestAttempt(attempts)
  const todayBucket = over && best ? attemptScore(best) + 1 : -1
  const max = Math.max(1, ...stats.distribution)

  return (
    <Modal title="Statistics" onClose={onClose}>
      <div className="grid grid-cols-4 gap-2">
        <Stat value={stats.played} label="Played" />
        <Stat value={`${stats.savedPct}%`} label="Castle saved" />
        <Stat value={stats.streak} label="Streak" />
        <Stat value={stats.maxStreak} label="Max streak" />
      </div>
      <p className="text-center text-sm text-ink/80">
        Perfect walls: <b>{stats.perfect}</b>
      </p>

      <section aria-label="Best result distribution">
        <h3 className="mb-2 font-extrabold">Best result (dry shells)</h3>
        <ul className="flex flex-col gap-1">
          {stats.distribution.map((n, i) => (
            <li key={i} className="flex items-center gap-2 text-sm">
              <span className="w-14 text-right font-bold">{LABELS[i]}</span>
              <div className="flex-1">
                <div
                  className={`rounded px-2 py-0.5 text-right font-bold ${i === todayBucket ? 'bg-sea-deep text-white' : 'bg-sand-dark'}`}
                  style={{ width: `${Math.max(8, (n / max) * 100)}%` }}
                >
                  {n}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex items-center justify-between gap-3 rounded-xl bg-sand/50 p-3">
        <div>
          <div className="text-xs text-ink/70">Next puzzle in</div>
          <Countdown />
        </div>
        {over && (
          <ShareButton
            text={buildShareText(puzzleNo, attempts)}
            className="h-11 rounded-2xl bg-sea-deep px-5 font-extrabold text-white shadow-[0_3px_0_#3a86a3] active:translate-y-0.5"
          />
        )}
      </div>
      {!over && <p className="text-center text-sm text-ink/70">Finish today's puzzle ({SHELL_COUNT} shells to find!) to share your result.</p>}
    </Modal>
  )
}
