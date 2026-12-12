import type { ReactNode } from 'react'
import { CONFIG } from '../config'
import { HelpIcon, MutedIcon, SoundIcon, StatsIcon } from './icons'

function IconButton({ label, pressed, onClick, children }: { label: string; pressed?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-full text-ink/70 transition-colors hover:bg-sand/70 active:bg-sand"
    >
      {children}
    </button>
  )
}

interface Props {
  /** Small pill next to the title: "#12", "Practice" or "Archive". */
  badge: string
  pass: boolean
  onPass: () => void
  muted: boolean
  onHelp: () => void
  onStats: () => void
  onToggleMute: () => void
}

export function Header({ badge, pass, onPass, muted, onHelp, onStats, onToggleMute }: Props) {
  return (
    <header className="glass flex items-center justify-between rounded-2xl py-0.5 pr-1 pl-4">
      <div className="flex flex-col items-start">
        <div className="flex items-baseline gap-2">
          <h1 className="text-2xl font-extrabold tracking-tight">{CONFIG.GAME_NAME}</h1>
          <span className="rounded-full bg-sand px-2 py-0.5 text-sm font-bold text-ink/70">{badge}</span>
        </div>
        {pass && (
          <button
            type="button"
            onClick={onPass}
            aria-label="Unlimited Pass active"
            className="-mt-0.5 mb-1 rounded-full bg-gold px-2 text-[11px] leading-5 font-extrabold"
          >
            Unlimited ✓
          </button>
        )}
      </div>
      <div className="flex">
        <IconButton label="How to play" onClick={onHelp}>
          <HelpIcon className="size-6" />
        </IconButton>
        <IconButton label="Statistics" onClick={onStats}>
          <StatsIcon className="size-6" />
        </IconButton>
        <IconButton label="Mute sound" pressed={muted} onClick={onToggleMute}>
          {muted ? <MutedIcon className="size-6" /> : <SoundIcon className="size-6" />}
        </IconButton>
      </div>
    </header>
  )
}
