import { COLS, colOf, rowOf } from '../game/board'
import { floodDelay, type FloodResult } from '../game/flood'
import { ghostCells, type GameState } from '../state/gameReducer'
import { Tile } from './Tile'

interface Props {
  state: GameState
  flood: FloodResult | null
  onTap: (index: number) => void
}

export function Board({ state, flood, onTap }: Props) {
  const { puzzle, bags, phase } = state
  const ghosts = ghostCells(state)

  return (
    <div
      role="group"
      aria-label="Beach board"
      className="glass grid gap-[3px] rounded-2xl p-[3px]"
      style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
    >
      {puzzle.tiles.map((type, i) => {
        const dist = flood?.dist[i] ?? -1
        const flooded = dist > 0
        const bagged = bags.includes(i)
        const tappable = phase === 'building' && type === 'sand'
        const name = type === 'sand' && bagged ? 'sand with sandbag' : type
        return (
          <Tile
            key={i}
            type={type}
            label={`${name}, row ${rowOf(i) + 1}, column ${colOf(i) + 1}${flooded ? ', flooded' : ''}`}
            hasBag={bagged}
            flooded={flooded}
            delayMs={flooded && flood ? floodDelay(dist, flood.maxDist) : 0}
            ghost={ghosts.includes(i)}
            onClick={tappable ? () => onTap(i) : undefined}
          />
        )
      })}
    </div>
  )
}
