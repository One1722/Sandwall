import { CONFIG } from '../config'
import { getItem, removeItem, setItem } from '../state/storage'

export type LicenseResult = { valid: boolean; reason?: string }

export interface LicenseVerifier {
  verify(key: string): Promise<LicenseResult>
}

const KEY_FORMAT = /^[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}$/

const normalize = (key: string) => key.trim().toUpperCase()

/**
 * Format-only check, by design.
 *
 * Lemon Squeezy license keys are random UUIDs with no embedded checksum or signature, so there is nothing we can
 * verify offline beyond "does it look like a key". For a static launch (no backend) that is the whole check:
 * anyone determined can type a made-up UUID. The pass only gates cosmetic and convenience perks, so that is an
 * accepted trade-off. Switch CONFIG.LICENSE_MODE to 'remote' once the Pages Function below exists.
 */
export const localFormatVerifier: LicenseVerifier = {
  async verify(key) {
    const k = normalize(key)
    if (!k) return { valid: false, reason: 'Enter your license key.' }
    if (!KEY_FORMAT.test(k)) {
      return { valid: false, reason: "That doesn't look like a license key. It looks like XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX." }
    }
    return { valid: true }
  },
}

/*
 * FUTURE: server-side verification (not built yet, so the site stays 100% static).
 *
 * Add a Cloudflare Pages Function at functions/api/verify-license.ts that:
 *   1. accepts POST { license_key } from this site,
 *   2. calls the Lemon Squeezy License API validate endpoint server-side
 *      (POST https://api.lemonsqueezy.com/v1/licenses/validate, form field license_key), and
 *   3. checks the response's `valid` flag (and that the key belongs to our store/product), then
 *   4. answers { valid: boolean }.
 * The validate endpoint needs no API secret, but doing it server-side keeps the product check out of the client.
 * Then set CONFIG.LICENSE_MODE = 'remote'.
 */
export const remoteVerifier: LicenseVerifier = {
  async verify(key) {
    const k = normalize(key)
    if (!k) return { valid: false, reason: 'Enter your license key.' }
    try {
      const res = await fetch('/api/verify-license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ license_key: k }),
      })
      if (!res.ok) throw new Error(String(res.status))
      const data = (await res.json()) as { valid?: boolean }
      return data.valid === true ? { valid: true } : { valid: false, reason: "We couldn't find that license key." }
    } catch {
      return { valid: false, reason: "Couldn't reach the license server. Check your connection and try again." }
    }
  },
}

export const getVerifier = (): LicenseVerifier => (CONFIG.LICENSE_MODE === 'remote' ? remoteVerifier : localFormatVerifier)

/* ---------- storage ---------- */

const STORE = 'license'
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())

/** The saved (normalized) key, or null. */
export function getLicense(): string | null {
  const key = getItem<string>(STORE)
  return typeof key === 'string' && key !== '' ? key : null
}

/** Verify, and on success store the normalized key. */
export async function activateLicense(key: string): Promise<LicenseResult> {
  const result = await getVerifier().verify(key)
  if (result.valid) {
    setItem(STORE, normalize(key))
    notify()
  }
  return result
}

export function clearLicense(): void {
  removeItem(STORE)
  notify()
}

/** For useSyncExternalStore: also reacts to the license changing in another tab. */
export function subscribeLicense(onChange: () => void): () => void {
  listeners.add(onChange)
  const onStorage = (e: StorageEvent) => e.key?.endsWith(STORE) && onChange()
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', onStorage)
  }
}
