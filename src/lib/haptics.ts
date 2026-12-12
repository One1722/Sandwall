import { isMuted } from './audio'

const PATTERNS = {
  bagPlace: 10,
  castleSaved: [30, 40, 30, 40, 70],
}

/** Vibrate where supported; silently does nothing elsewhere or when muted. */
export function haptic(kind: keyof typeof PATTERNS) {
  if (isMuted() || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
  navigator.vibrate(PATTERNS[kind])
}
