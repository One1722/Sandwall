import { beforeEach, describe, expect, it, vi } from 'vitest'
import { activateLicense, clearLicense, getLicense, localFormatVerifier } from './license'

const KEY = '0a1b2c3d-4e5f-6789-abcd-ef0123456789'

beforeEach(() => {
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  })
})

describe('localFormatVerifier', () => {
  it('accepts UUID-style keys in any case, with spaces around', async () => {
    expect((await localFormatVerifier.verify(`  ${KEY}\n`)).valid).toBe(true)
    expect((await localFormatVerifier.verify(KEY.toUpperCase())).valid).toBe(true)
  })

  it('rejects empty and malformed keys with a reason', async () => {
    for (const bad of ['', '   ', 'hello', KEY.slice(1), KEY + '0', KEY.replace('a', 'g')]) {
      const r = await localFormatVerifier.verify(bad)
      expect(r.valid).toBe(false)
      expect(r.reason).toBeTruthy()
    }
  })
})

describe('license storage', () => {
  it('stores the normalized key on success, and nothing on failure', async () => {
    expect((await activateLicense('nope')).valid).toBe(false)
    expect(getLicense()).toBeNull()
    expect((await activateLicense(` ${KEY} `)).valid).toBe(true)
    expect(getLicense()).toBe(KEY.toUpperCase())
    clearLicense()
    expect(getLicense()).toBeNull()
  })
})
