import { useSyncExternalStore } from 'react'
import { CONFIG } from '../config'
import { localDateString } from '../game/daily'
import { getLicense, subscribeLicense } from '../lib/license'
import { getItem, setItem } from './storage'

export const hasPass = () => getLicense() !== null
export const canOpenArchive = () => hasPass()
export const shouldShowAds = () => CONFIG.ADS_ENABLED && !hasPass()

/* ---------- free practice: one board per local day ---------- */

const usedKey = (date: string) => `practice:used:${date}`
const practiceUsed = (date: string) => getItem<boolean>(usedKey(date)) === true

/** The date whose free board is being played in this page session (so retries still work after it is "used"). */
let sessionDate: string | null = null

/** Pass holders always can; free players can until they release the tide on today's board (or while still playing it). */
export function canPlayPractice(date: string = localDateString()): boolean {
  return hasPass() || !practiceUsed(date) || sessionDate === date
}

/** Call when the tide is first released on the free practice board. */
export function consumePractice(date: string = localDateString()) {
  setItem(usedKey(date), true)
  sessionDate = date
}

/** Re-renders when the license is activated or removed. */
export function useEntitlements() {
  const pass = useSyncExternalStore(subscribeLicense, hasPass)
  return { hasPass: pass, canOpenArchive: pass, showAds: CONFIG.ADS_ENABLED && !pass }
}
