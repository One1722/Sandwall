import { expect, it } from 'vitest'
import { buildShareText } from './share'

it('builds spoiler-free share text', () => {
  const text = buildShareText(42, [
    { saved: false, shells: 0 },
    { saved: true, shells: 1 },
    { saved: true, shells: 3 },
  ])
  expect(text).toBe('Sandwall #42\nTry 1: 🌊\nTry 2: 🏰🐚⬜⬜\nTry 3: 🏰🐚🐚🐚\nsandwall.pages.dev')
})
