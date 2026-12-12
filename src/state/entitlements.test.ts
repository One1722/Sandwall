import { beforeEach, describe, expect, it, vi } from 'vitest'
import { activateLicense, clearLicense } from '../lib/license'
import { clearMemoryFallback } from './storage'
import { canOpenArchive, canPlayPractice, consumePractice, hasPass, shouldShowAds } from './entitlements'

beforeEach(() => {
  const data = new Map<string, string>()
  clearMemoryFallback()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  })
  vi.stubGlobal('window', { addEventListener: () => {}, removeEventListener: () => {} })
})

describe('entitlements', () => {
  it('free players: one practice board per day, no archive', () => {
    expect(hasPass()).toBe(false)
    expect(canOpenArchive()).toBe(false)
    expect(canPlayPractice('2030-01-01')).toBe(true)
    consumePractice('2030-01-01')
    expect(canPlayPractice('2030-01-01')).toBe(true) // still playing it this session
    expect(canPlayPractice('2030-01-02')).toBe(true) // a new day, a new board
  })

  it('a used board stays locked after a reload (no session)', async () => {
    vi.resetModules()
    const first = await import('./entitlements')
    first.consumePractice('2030-02-01')
    vi.resetModules() // fresh module = fresh page load; storage survives
    const second = await import('./entitlements')
    expect(second.canPlayPractice('2030-02-01')).toBe(false)
  })

  it('the pass unlocks everything', async () => {
    await activateLicense('0a1b2c3d-4e5f-6789-abcd-ef0123456789')
    expect(hasPass()).toBe(true)
    expect(canOpenArchive()).toBe(true)
    expect(shouldShowAds()).toBe(false)
    clearLicense()
    expect(hasPass()).toBe(false)
  })
})
