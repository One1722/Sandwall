import { expect, it } from 'vitest'
import { CONFIG } from '../config'
import { buildShareText } from './share'

it('builds spoiler-free share text', () => {
  const text = buildShareText(42, [
    { saved: false, shells: 0 },
    { saved: true, shells: 1 },
    { saved: true, shells: 3 },
  ])
  expect(text).toBe('Sandwall #42\nTry 1: 🌊\nTry 2: 🏰🐚⬜⬜\nTry 3: 🏰🐚🐚🐚\n' + CONFIG.SITE_URL.replace(/^https?:\/\//, ''))
})
