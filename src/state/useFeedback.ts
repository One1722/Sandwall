import { useEffect, useRef, useState } from 'react'
import { isPerfect, type AttemptResult } from '../game/attempts'
import { WAVES, WAVE_GAP_MS, castlePopDelay, shellPopDelay } from '../game/flood'
import { play } from '../lib/audio'
import { haptic } from '../lib/haptics'
import type { Phase } from './gameReducer'

/**
 * Sound + haptics for the flood and its result.
 * Returns `celebrate`: true only for a result the player just watched happen (not one restored after a refresh).
 */
export function useFeedback(phase: Phase, attempts: readonly AttemptResult[]) {
  const prev = useRef(phase)
  const [celebrate, setCelebrate] = useState(false)
  const [shownPhase, setShownPhase] = useState(phase)

  // Derived during render (the sanctioned "adjust state on change" pattern), not in an effect.
  if (phase !== shownPhase) {
    setShownPhase(phase)
    if (phase === 'building') setCelebrate(false)
    else if (shownPhase === 'flooding') setCelebrate(true)
  }

  useEffect(() => {
    const was = prev.current
    prev.current = phase

    if (phase === 'flooding') {
      play('foghorn')
      const timers = Array.from({ length: WAVES }, (_, w) => setTimeout(() => play('wave'), 150 + w * WAVE_GAP_MS))
      return () => timers.forEach(clearTimeout)
    }

    if (was === 'flooding') {
      const last = attempts[attempts.length - 1]
      if (!last) return
      if (!last.saved) return play('washedAway')
      for (let i = 0; i < last.shells; i++) play('shellSaved', i, shellPopDelay(i) / 1000)
      play('castleSaved', isPerfect(last) ? 1 : 0, castlePopDelay(last.shells) / 1000)
      haptic('castleSaved')
    }
  }, [phase, attempts])

  return celebrate
}
