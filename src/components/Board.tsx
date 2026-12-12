import { COLS, colOf, indicesOf, rowOf } from '../game/board'
import { castlePopDelay, floodDelay, shellPopDelay, type FloodResult } from '../game/flood'
import { ghostCells, type GameState } from '../state/gameReducer'
import { Tile, type Outcome } from './Tile'

interface Props {
  state: GameState
  flood: FloodResult | null
  /** The player just watched a result: pop the dry shells and bounce the castle. */
  celebrate: boolean
  goldFlag?: boolean
  onTap: (index: number) => void
}

export function Board({ state, flood, celebrate, goldFlag, onTap }: Props) {
  const { puzzle, bags, phase } = state
  const ghosts = ghostCells(state)
  const dryShells =
    celebrate && flood && !flood.castleFlooded ? indicesOf(puzzle.tiles, 'shell').filter((i) => flood.dist[i] < 0) : []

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
        let outcome: Outcome | undefined
        if (dryShells.includes(i)) outcome = { kind: 'shell', delayMs: shellPopDelay(dryShells.indexOf(i)) }
        else if (type === 'castle' && flood && celebrate && !flood.castleFlooded) {
          outcome = { kind: 'castle', delayMs: castlePopDelay(dryShells.length) }
        }
        return (
          <Tile
            key={i}
            type={type}
            label={`${name}, row ${rowOf(i) + 1}, column ${colOf(i) + 1}${flooded ? ', flooded' : ''}`}
            hasBag={bagged}
            flooded={flooded}
            delayMs={flooded && flood ? floodDelay(dist, flood.maxDist) : 0}
            foam={phase === 'flooding'}
            outcome={outcome}
            shimmerMs={(i % COLS) * 450}
            ghost={ghosts.includes(i)}
            goldFlag={goldFlag}
            onClick={tappable ? () => onTap(i) : undefined}
          />
        )
      })}
    </div>
  )
}
