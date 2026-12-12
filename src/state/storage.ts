/**
 * Tiny localStorage wrapper. Never throws: private modes, quota errors and corrupt JSON all fall back quietly.
 * When localStorage is unavailable (or a write fails) values live in an in-memory map, so the game keeps working
 * for the rest of the session; they just won't survive a reload.
 */

const PREFIX = 'sandwall:v1:'
const LICENSE_KEY = PREFIX + 'license'

const memory = new Map<string, string>()

/** `localStorage` itself can throw (blocked cookies / some private modes), so never touch it bare. */
function store(): Storage | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

export function getItem<T>(name: string): T | null {
  const key = PREFIX + name
  try {
    const raw = memory.get(key) ?? store()?.getItem(key) ?? null
    return raw === null ? null : (JSON.parse(raw) as T)
  } catch {
    return null
  }
}

export function setItem(name: string, value: unknown): void {
  const key = PREFIX + name
  let raw: string
  try {
    raw = JSON.stringify(value)
  } catch {
    return
  }
  try {
    const ls = store()
    if (!ls) throw new Error('no storage')
    ls.setItem(key, raw)
    memory.delete(key) // localStorage is the source of truth again
  } catch {
    memory.set(key, raw)
  }
}

export function removeItem(name: string): void {
  const key = PREFIX + name
  memory.delete(key)
  try {
    store()?.removeItem(key)
  } catch {
    // Nothing to do.
  }
}

/** "Reset game data": remove every `sandwall:v1:*` entry except the license key. */
export function resetGameData(): void {
  for (const key of [...memory.keys()]) if (key !== LICENSE_KEY) memory.delete(key)
  try {
    const ls = store()
    if (!ls) return
    const keys = Array.from({ length: ls.length }, (_, i) => ls.key(i)).filter(
      (k): k is string => k !== null && k.startsWith(PREFIX) && k !== LICENSE_KEY,
    )
    keys.forEach((k) => ls.removeItem(k))
  } catch {
    // Nothing to do.
  }
}

/** For tests: forget values held only in the in-memory fallback. */
export const clearMemoryFallback = () => memory.clear()
