import { CELLS, COLS, NEIGHBORS, ROWS, indicesOf, rowOf, type Tile } from './board'
import { FALLBACK_BOARD } from './fallback'
import { flood } from './flood'
import { createRng, type Rng } from './rng'
import { solveCastleOnly, solveFull } from './solver'

export interface Puzzle {
  tiles: Tile[]
  /** Sandbag budget = size of the minimum full cut, so a perfect wall always exists. */
  budget: number
  /** One optimal perfect wall (sand cell indices). */
  solution: number[]
  /** Bags needed to save only the castle (always < budget). */
  castleOnlySize: number
  /** How many boards were generated before this one was accepted (0 for the fallback board). */
  tries: number
  usedFallback: boolean
}

export const MAX_TRIES = 500
export const MIN_BUDGET = 4
export const MAX_BUDGET = 7

const MIN_ROCKS = 6 // 6/56 ≈ 10.7% of non-sea tiles
const MAX_ROCKS = 10 // 10/56 ≈ 17.9%

/** Rocks one at a time; tiles next to an existing rock are 4x as likely per rock neighbour (slight clustering). */
function placeRocks(tiles: Tile[], rng: Rng) {
  const count = rng.int(MIN_ROCKS, MAX_ROCKS)
  for (let k = 0; k < count; k++) {
    const open = indicesOf(tiles, 'sand')
    const weights = open.map((i) => 1 + 3 * NEIGHBORS[i].filter((n) => tiles[n] === 'rock').length)
    tiles[open[rng.weighted(weights)]] = 'rock'
  }
}

function randomBoard(rng: Rng): Tile[] {
  const tiles: Tile[] = Array.from({ length: CELLS }, (_, i) => (i < COLS ? 'sea' : 'sand'))
  placeRocks(tiles, rng)

  const free = (minRow: number) => indicesOf(tiles, 'sand').filter((i) => rowOf(i) >= minRow && rowOf(i) < ROWS)
  tiles[rng.pick(free(5))] = 'castle'
  for (let s = 0; s < 3; s++) tiles[rng.pick(free(2))] = 'shell'
  return tiles
}

/** Returns a finished puzzle if the board meets every constraint, otherwise null. */
export function evaluateBoard(tiles: Tile[], tries: number, usedFallback: boolean): Puzzle | null {
  const dry = flood(tiles, [])
  const targets = [...indicesOf(tiles, 'castle'), ...indicesOf(tiles, 'shell')]
  if (targets.some((i) => dry.dist[i] < 0)) return null // everything must be reachable by water

  const full = solveFull(tiles)
  if (full.size < MIN_BUDGET || full.size > MAX_BUDGET) return null

  const castleOnly = solveCastleOnly(tiles)
  if (castleOnly.size >= full.size) return null // shells must be a real trade-off

  return {
    tiles,
    budget: full.size,
    solution: full.cells,
    castleOnlySize: castleOnly.size,
    tries,
    usedFallback,
  }
}

/** Deterministic: the same seed always yields the same puzzle. */
export function generatePuzzle(seed: string): Puzzle {
  const rng = createRng(seed)
  for (let tries = 1; tries <= MAX_TRIES; tries++) {
    const puzzle = evaluateBoard(randomBoard(rng), tries, false)
    if (puzzle) return puzzle
  }
  const fallback = evaluateBoard([...FALLBACK_BOARD], 0, true)
  if (!fallback) throw new Error('Fallback board is invalid')
  return fallback
}
