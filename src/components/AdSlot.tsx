import { useEntitlements } from '../state/entitlements'

/** Fixed heights per slot, so an ad loading in can never shift the layout. */
const MIN_HEIGHT = { 'result-below': 'min-h-[100px]', 'archive-footer': 'min-h-[90px]' } as const

/**
 * Hidden placeholder. Renders nothing at all (no DOM, no space) unless ads are enabled and the player has no pass.
 * Never place one on or near the board during play.
 */
export function AdSlot({ id }: { id: keyof typeof MIN_HEIGHT }) {
  const { showAds } = useEntitlements()
  if (!showAds) return null

  return (
    <aside aria-label="Advertisement" data-ad-slot={id} className={`glass flex flex-col rounded-2xl p-2 ${MIN_HEIGHT[id]}`}>
      <span className="text-center text-[10px] tracking-wide text-ink/75 uppercase">Advertisement</span>
      {/* TODO: ad network code for this slot goes here (none yet; do not add scripts without a decision). */}
    </aside>
  )
}
