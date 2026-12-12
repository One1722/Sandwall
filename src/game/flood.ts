import { NEIGHBORS, indicesOf, type Tile } from './board'
import type { AttemptResult } from './attempts'

export interface FloodResult {
  /** BFS distance from the sea per cell: 0 = sea, -1 = stays dry (rock, bagged sand, cut off). */
  dist: number[]
  maxDist: number
  castleFlooded: boolean
  dryShells: number
}

/** Spread water orthogonally from every sea tile through anything that isn't a rock or a sandbag. */
export function flood(tiles: readonly Tile[], bags: Iterable<number>): FloodResult {
  const bagSet = new Set(bags)
  const dist: number[] = tiles.map(() => -1)
  const queue: number[] = []
  tiles.forEach((t, i) => {
    if (t === 'sea') {
      dist[i] = 0
      queue.push(i)
    }
  })

  let maxDist = 0
  for (let head = 0; head < queue.length; head++) {
    const i = queue[head]
    for (const n of NEIGHBORS[i]) {
      if (dist[n] !== -1 || tiles[n] === 'rock') continue
      if (tiles[n] === 'sand' && bagSet.has(n)) continue
      dist[n] = dist[i] + 1
      maxDist = Math.max(maxDist, dist[n])
      queue.push(n)
    }
  }

  const castleFlooded = indicesOf(tiles, 'castle').some((i) => dist[i] >= 0)
  const dryShells = indicesOf(tiles, 'shell').filter((i) => dist[i] < 0).length
  return { dist, maxDist, castleFlooded, dryShells }
}

export function toAttempt(f: FloodResult): AttemptResult {
  return f.castleFlooded ? { saved: false, shells: 0 } : { saved: true, shells: f.dryShells }
}

export const WAVES = 3
export const WAVE_GAP_MS = 600
const STAGGER_MS = 300 // spread of tiles inside one wave
const SETTLE_MS = 700 // colour transition + a little breathing room

/** Which of the 3 waves (0, 1, 2) a flooded tile belongs to: distances split into 3 roughly equal bands. */
export function waveOf(dist: number, maxDist: number): number {
  return Math.min(WAVES - 1, Math.floor(((dist - 1) * WAVES) / maxDist))
}

/** Transition delay in ms for a flooded tile: wave gap plus a small stagger by distance. */
export function floodDelay(dist: number, maxDist: number): number {
  const position = ((dist - 1) * WAVES) / maxDist
  const wave = waveOf(dist, maxDist)
  return wave * WAVE_GAP_MS + (position - wave) * STAGGER_MS
}

/** How long the whole flooding animation lasts. */
export function floodDuration(maxDist: number): number {
  return maxDist < 1 ? WAVE_GAP_MS : floodDelay(maxDist, maxDist) + SETTLE_MS
}

/** Result celebration: each dry shell pops in turn, then the castle bounces. Shared by visuals and sound. */
export const SHELL_STEP_MS = 200
export const shellPopDelay = (k: number) => k * SHELL_STEP_MS
export const castlePopDelay = (dryShells: number) => dryShells * SHELL_STEP_MS + 150
