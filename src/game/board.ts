export type Tile = 'sea' | 'sand' | 'rock' | 'castle' | 'shell'

export const COLS = 7
export const ROWS = 9
export const CELLS = COLS * ROWS

export const rowOf = (i: number) => Math.floor(i / COLS)
export const colOf = (i: number) => i % COLS

/** Orthogonal neighbours of every cell, precomputed once. */
export const NEIGHBORS: number[][] = Array.from({ length: CELLS }, (_, i) => {
  const r = rowOf(i)
  const c = colOf(i)
  const out: number[] = []
  if (r > 0) out.push(i - COLS)
  if (r < ROWS - 1) out.push(i + COLS)
  if (c > 0) out.push(i - 1)
  if (c < COLS - 1) out.push(i + 1)
  return out
})

/** Tiles that water can enter (everything except rocks). */
export const isWet = (t: Tile) => t !== 'rock'

/** Indices of every tile of the given type. */
export function indicesOf(tiles: readonly Tile[], type: Tile): number[] {
  const out: number[] = []
  tiles.forEach((t, i) => {
    if (t === type) out.push(i)
  })
  return out
}

const CHARS: Record<string, Tile> = { '~': 'sea', '.': 'sand', '#': 'rock', C: 'castle', S: 'shell' }

/** Build a board from 9 strings of 7 chars: ~ sea, . sand, # rock, C castle, S shell. */
export function parseBoard(rows: readonly string[]): Tile[] {
  if (rows.length !== ROWS || rows.some((r) => r.length !== COLS)) {
    throw new Error(`Board must be ${COLS}x${ROWS}`)
  }
  return rows.join('').split('').map((ch) => {
    const t = CHARS[ch]
    if (!t) throw new Error(`Bad board character "${ch}"`)
    return t
  })
}
