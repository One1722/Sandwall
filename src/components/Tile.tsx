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
  onClick?: () => void
}

const icon = 'size-[72%] drop-shadow-[0_1px_0_rgb(0_0_0/0.12)]'
const after = (ms: number) => ({ animationDelay: `${ms}ms` })

export function Tile({ type, label, hasBag, flooded, delayMs, foam, outcome, shimmerMs, ghost, goldFlag, onClick }: Props) {
  const colour =
    type === 'sea' ? 'bg-sea-deep' : type === 'rock' ? 'bg-rock' : flooded ? 'bg-sea shadow-tile-wet' : 'bg-sand'

  return (
    <button
      type="button"
      aria-label={label}
      disabled={!onClick}
      onClick={onClick}
      style={{ transitionDelay: `${flooded ? delayMs : 0}ms` }}
      className={`relative grid aspect-square min-h-11 place-items-center rounded-lg shadow-tile
        transition-[background-color,box-shadow,transform] duration-500 enabled:active:scale-95
        ${colour} ${ghost ? 'outline-2 -outline-offset-3 outline-dashed outline-ink' : ''}`}
    >
      {type === 'sea' && <WaveIcon className="size-full motion-safe:animate-shimmer" style={after(shimmerMs)} />}
      {foam && flooded && (
        <span aria-hidden="true" className="absolute inset-0 animate-foam rounded-lg ring-4 ring-white/90" style={after(delayMs)} />
      )}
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
      {hasBag && <SandbagIcon className={`${icon} animate-bag-drop`} />}
    </button>
  )
}
