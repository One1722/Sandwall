import { parseBoard } from './board'

/** Hand-made board used only if 500 random tries all fail. Validated in generator.test.ts. */
export const FALLBACK_BOARD = parseBoard([
  '~~~~~~~',
  '.......',
  '.#..#..',
  '..S...#',
  '.#..#..',
  '...S..#',
  '.#.#...',
  '..S#...',
  '...C...',
])
