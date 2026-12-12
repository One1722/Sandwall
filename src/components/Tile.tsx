import type { Tile as TileType } from '../game/board'
import { CastleIcon, RockIcon, SandbagIcon, ShellIcon, WaveIcon } from './icons'

interface Props {
  type: TileType
  label: string
  hasBag: boolean
  flooded: boolean
  /** Transition delay (ms) so water arrives wave by wave. */
  delayMs: number
  /** Part of the revealed perfect wall. */
  ghost: boolean
  onClick?: () => void
}

const icon = 'size-[72%] drop-shadow-[0_1px_0_rgb(0_0_0/0.12)]'

export function Tile({ type, label, hasBag, flooded, delayMs, ghost, onClick }: Props) {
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
        transition-[background-color,box-shadow,transform] duration-500 enabled:active:scale-90
        ${colour} ${ghost ? 'outline-2 -outline-offset-3 outline-dashed outline-ink' : ''}`}
    >
      {type === 'sea' && <WaveIcon className="size-full" />}
      {type === 'rock' && <RockIcon className={icon} />}
      {type === 'castle' && <CastleIcon className={icon} />}
      {type === 'shell' && <ShellIcon className={icon} />}
      {hasBag && <SandbagIcon className={`${icon} animate-pop`} />}
    </button>
  )
}
