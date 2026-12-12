/** Tiny localStorage wrapper. Never throws: private mode, quota errors and corrupt JSON all fall back quietly. */

const PREFIX = 'sandwall:v1:'

export function getItem<T>(name: string): T | null {
  try {
    const raw = localStorage.getItem(PREFIX + name)
    return raw === null ? null : (JSON.parse(raw) as T)
  } catch {
    return null
  }
}

export function setItem(name: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + name, JSON.stringify(value))
  } catch {
    // Storage unavailable or full: the game still works, it just won't persist.
  }
}

export function removeItem(name: string): void {
  try {
    localStorage.removeItem(PREFIX + name)
  } catch {
    // Nothing to do.
  }
}
