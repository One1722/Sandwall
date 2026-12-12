import { useEffect, useMemo, useReducer } from 'react'
import { localDateString } from '../game/daily'
import { flood, floodDuration } from '../game/flood'
import { initGame, reducer, saveDaily } from './gameReducer'
import { recordDaily } from './stats'

export function useGame() {
  const [state, dispatch] = useReducer(reducer, undefined, () => initGame(localDateString()))
  const { puzzle, bags, phase } = state

  // Persist after every change so a refresh restores exactly this state.
  useEffect(() => saveDaily(state), [state])

  // Count the daily in the stats once it is over (also covers a refresh mid-flood on the last attempt).
  useEffect(() => {
    if (phase === 'done') recordDaily(state.date, state.attempts)
  }, [phase, state.date, state.attempts])

  // Water map for the board: shown while flooding and after the result.
  const floodResult = useMemo(
    () => (phase === 'building' ? null : flood(puzzle.tiles, bags)),
    [phase, puzzle, bags],
  )

  // Let the CSS animation finish, then move on to the result.
  const maxDist = floodResult?.maxDist ?? 0
  useEffect(() => {
    if (phase !== 'flooding') return
    const id = setTimeout(() => dispatch({ type: 'floodDone' }), floodDuration(maxDist))
    return () => clearTimeout(id)
  }, [phase, maxDist])

  // If the tab stays open past midnight, switch to the new day's puzzle when the player returns.
  useEffect(() => {
    const checkDate = () => {
      const today = localDateString()
      if (document.visibilityState === 'visible' && today !== state.date) {
        dispatch({ type: 'newDay', state: initGame(today) })
      }
    }
    document.addEventListener('visibilitychange', checkDate)
    window.addEventListener('focus', checkDate)
    return () => {
      document.removeEventListener('visibilitychange', checkDate)
      window.removeEventListener('focus', checkDate)
    }
  }, [state.date])

  return { state, flood: floodResult, dispatch }
}
