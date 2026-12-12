import type { Tile as TileType } from '../game/board'
import { CastleIcon, RockIcon, SandbagIcon, ShellIcon, SparkleIcon, WaveIcon } from './icons'

export interface Outcome {
  kind: 'castle' | 'shell'
  delayMs: number
}

interface Props {
  type: TileType
  label: string
  hasBag: boolean
  flooded: boolean
  /** Transition delay (ms) so water arrives wave by wave. */
  delayMs: number
  /** Show the foam ripple (only while the water is rising). */
  foam: boolean
  /** Dry castle / shell celebration after a result the player just watched. */
  outcome?: Outcome
  /** Offset (ms) so the sea shimmer isn't in lockstep. */
  shimmerMs: number
  /** Part of the revealed perfect wall. */
  ghost: boolean
  /** Unlimited Pass supporter perk. */
  goldFlag?: boolean
  /** After a result, castle/shell get a non-colour cue: water wave or dry tick. */
  status?: 'flooded' | 'dry'
  /** Roving tabindex: only one tile is in the tab order. */
  tabIndex: number
  buttonRef: (el: HTMLButtonElement | null) => void
  onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => void
  onFocus: () => void
  onClick?: () => void
}

const icon = 'size-[72%] drop-shadow-[0_1px_0_rgb(0_0_0/0.12)]'
const after = (ms: number) => ({ animationDelay: `${ms}ms` })

export function Tile({ type, label, hasBag, flooded, delayMs, foam, outcome, shimmerMs, ghost, goldFlag, status, tabIndex, buttonRef, onKeyDown, onFocus, onClick }: Props) {
  const colour =
    type === 'sea' ? 'bg-sea-deep' : type === 'rock' ? 'bg-rock' : flooded ? 'bg-sea shadow-tile-wet' : 'bg-sand'

  return (
    <button
      type="button"
      aria-label={label}
      ref={buttonRef}
      tabIndex={tabIndex}
      aria-disabled={!onClick}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onClick={onClick}
      style={{ transitionDelay: `${flooded ? delayMs : 0}ms` }}
      className={`relative grid aspect-square min-h-11 place-items-center rounded-lg shadow-tile
        transition-[background-color,box-shadow,transform] duration-500 not-aria-disabled:active:scale-95
        ${colour} ${ghost ? 'outline-2 -outline-offset-3 outline-dashed outline-ink' : ''}`}
    >
      {type === 'sea' && <WaveIcon className="size-full motion-safe:animate-shimmer" style={after(shimmerMs)} />}
      {foam && flooded && (
        <span aria-hidden="true" className="absolute inset-0 animate-foam rounded-lg ring-4 ring-white/90" style={after(delayMs)} />
      )}
      {type === 'sand' && flooded && <WaveIcon className="size-full" />}
      {type === 'rock' && <RockIcon className={icon} />}
      {type === 'castle' && (
        <CastleIcon
          gold={goldFlag}
          className={`${icon} ${outcome?.kind === 'castle' ? 'animate-castle-bounce' : ''}`}
          style={outcome?.kind === 'castle' ? after(outcome.delayMs) : undefined}
        />
      )}
      {type === 'shell' && (
        <>
          <ShellIcon
            className={`${icon} ${outcome?.kind === 'shell' ? 'animate-shell-pop' : ''}`}
            style={outcome?.kind === 'shell' ? after(outcome.delayMs) : undefined}
          />
          {outcome?.kind === 'shell' && (
            <SparkleIcon
              className="pointer-events-none absolute -top-1 -right-1 size-5 animate-sparkle motion-reduce:hidden"
              style={after(outcome.delayMs)}
            />
          )}
        </>
      )}
      {status && (
        <span
          aria-hidden="true"
          className={`absolute -right-0.5 -bottom-0.5 grid size-4 place-items-center rounded-full text-[11px] leading-none font-extrabold ring-1 ring-ink/40 ${status === 'dry' ? 'bg-white text-ink' : 'bg-sea-ink text-white'}`}
        >
          {status === 'dry' ? '✓' : '≈'}
        </span>
      )}
      {hasBag && <SandbagIcon className={`${icon} animate-bag-drop`} />}
    </button>
  )
}
