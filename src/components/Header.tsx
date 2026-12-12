import type { ReactNode } from 'react'
import { CONFIG } from '../config'
import { HelpIcon, SoundIcon, StatsIcon } from './icons'

// Placeholder buttons: they get wired up later.
function IconButton({ label, children }: { label: string; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="grid size-11 place-items-center rounded-full text-ink/70 transition-colors hover:bg-sand/70 active:bg-sand"
    >
      {children}
    </button>
  )
}

export function Header({ puzzleNo }: { puzzleNo: number }) {
  return (
    <header className="glass flex items-center justify-between rounded-2xl py-0.5 pr-1 pl-4">
      <div className="flex items-baseline gap-2">
        <h1 className="text-2xl font-extrabold tracking-tight">{CONFIG.GAME_NAME}</h1>
        <span className="rounded-full bg-sand px-2 py-0.5 text-sm font-bold text-ink/70">#{puzzleNo}</span>
      </div>
      <div className="flex">
        <IconButton label="How to play">
          <HelpIcon className="size-6" />
        </IconButton>
        <IconButton label="Statistics">
          <StatsIcon className="size-6" />
        </IconButton>
        <IconButton label="Sound">
          <SoundIcon className="size-6" />
        </IconButton>
      </div>
    </header>
  )
}
