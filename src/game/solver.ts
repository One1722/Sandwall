import { NEIGHBORS, isWet, type Tile } from './board'

export interface CutResult {
  /** Minimum number of sandbags needed (Infinity if a target touches the sea directly). */
  size: number
  /** One optimal set of sand cells to bag. */
  cells: number[]
}

const INF = 1e9

/**
 * Minimum vertex cut between the sea and the target tiles, via max-flow (Edmonds-Karp)
 * on a node-split graph: every tile is `in -> out`; sand costs 1, everything else is free to cross.
 * Rocks are left out of the graph entirely.
 */
function minCut(tiles: readonly Tile[], isTarget: (t: Tile) => boolean): CutResult {
  const n = tiles.length
  const S = 2 * n
  const T = 2 * n + 1
  const nodeCount = 2 * n + 2
  const to: number[] = []
  const cap: number[] = []
  const adj: number[][] = Array.from({ length: nodeCount }, () => [])

  // Each edge is stored with its reverse at index ^ 1.
  const addEdge = (u: number, v: number, c: number) => {
    adj[u].push(to.length)
    to.push(v)
    cap.push(c)
    adj[v].push(to.length)
    to.push(u)
    cap.push(0)
  }

  tiles.forEach((t, i) => {
    if (!isWet(t)) return
    addEdge(2 * i, 2 * i + 1, t === 'sand' ? 1 : INF)
    if (t === 'sea') addEdge(S, 2 * i, INF)
    if (isTarget(t)) addEdge(2 * i + 1, T, INF)
    for (const j of NEIGHBORS[i]) {
      if (isWet(tiles[j])) addEdge(2 * i + 1, 2 * j, INF)
    }
  })

  let flow = 0
  for (;;) {
    // BFS for a shortest augmenting path.
    const prevEdge = new Array<number>(nodeCount).fill(-1)
    const seen = new Array<boolean>(nodeCount).fill(false)
    seen[S] = true
    const queue = [S]
    for (let head = 0; head < queue.length && !seen[T]; head++) {
      const u = queue[head]
      for (const e of adj[u]) {
        if (cap[e] > 0 && !seen[to[e]]) {
          seen[to[e]] = true
          prevEdge[to[e]] = e
          queue.push(to[e])
        }
      }
    }

    if (!seen[T]) {
      // `seen` is now the sea side of the min cut: saturated sand nodes straddling it are the cut.
      const cells: number[] = []
      tiles.forEach((t, i) => {
        if (t === 'sand' && seen[2 * i] && !seen[2 * i + 1]) cells.push(i)
      })
      return { size: flow, cells }
    }

    let bottleneck = Infinity
    for (let v = T; v !== S; v = to[prevEdge[v] ^ 1]) {
      bottleneck = Math.min(bottleneck, cap[prevEdge[v]])
    }
    if (bottleneck >= INF) return { size: Infinity, cells: [] }
    for (let v = T; v !== S; v = to[prevEdge[v] ^ 1]) {
      cap[prevEdge[v]] -= bottleneck
      cap[prevEdge[v] ^ 1] += bottleneck
    }
    flow += bottleneck
  }
}

/** Cheapest wall that keeps the castle AND every shell dry. */
export const solveFull = (tiles: readonly Tile[]) =>
  minCut(tiles, (t) => t === 'castle' || t === 'shell')

/** Cheapest wall that only protects the castle (shells are just water carriers). */
export const solveCastleOnly = (tiles: readonly Tile[]) => minCut(tiles, (t) => t === 'castle')
