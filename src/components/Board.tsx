import { useRef, useState, type KeyboardEvent } from 'react'
import { COLS, ROWS, colOf, indicesOf, rowOf } from '../game/board'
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
  /** "T" key shortcut. */
  onRelease: () => void
}

export function Board({ state, flood, celebrate, goldFlag, onTap, onRelease }: Props) {
  const { puzzle, bags, phase } = state
  // Roving tabindex: one tab stop, arrow keys move within the grid. Start on the first beach row.
  const [focusIdx, setFocusIdx] = useState(COLS)
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const move = (to: number) => {
    setFocusIdx(to)
    refs.current[to]?.focus()
  }
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const r = rowOf(i)
    const c = colOf(i)
    const target: Record<string, number> = {
      ArrowLeft: c > 0 ? i - 1 : i,
      ArrowRight: c < COLS - 1 ? i + 1 : i,
      ArrowUp: r > 0 ? i - COLS : i,
      ArrowDown: r < ROWS - 1 ? i + COLS : i,
      Home: r * COLS,
      End: r * COLS + COLS - 1,
    }
    if (e.key in target) {
      e.preventDefault()
      move(target[e.key])
    } else if ((e.key === 't' || e.key === 'T') && phase === 'building') {
      e.preventDefault()
      onRelease()
    }
  }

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
        const settled = phase === 'result' || phase === 'done'
        const status = settled && (type === 'castle' || type === 'shell') ? (flooded ? 'flooded' : 'dry') : undefined
        const label = [
          `Row ${rowOf(i) + 1}`,
          `column ${colOf(i) + 1}`,
          type,
          bagged ? 'sandbag placed' : tappable ? 'empty' : '',
          flooded && phase !== 'building' ? 'flooded' : status === 'dry' ? 'dry' : '',
        ]
          .filter(Boolean)
          .join(', ')
        let outcome: Outcome | undefined
        if (dryShells.includes(i)) outcome = { kind: 'shell', delayMs: shellPopDelay(dryShells.indexOf(i)) }
        else if (type === 'castle' && flood && celebrate && !flood.castleFlooded) {
          outcome = { kind: 'castle', delayMs: castlePopDelay(dryShells.length) }
        }
        return (
          <Tile
            key={i}
            type={type}
            label={label}
            status={status}
            tabIndex={i === focusIdx ? 0 : -1}
            buttonRef={(el) => {
              refs.current[i] = el
            }}
            onKeyDown={(e) => onKeyDown(e, i)}
            onFocus={() => setFocusIdx(i)}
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
