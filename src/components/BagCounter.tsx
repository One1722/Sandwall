import { SandbagIcon } from './icons'

interface Props {
  used: number
  budget: number
  /** Changes each time the player tries to exceed the budget; re-triggers the shake. */
  shakeKey: number
}

export function BagCounter({ used, budget, shakeKey }: Props) {
  return (
    <div
      key={shakeKey}
      role="status"
      aria-label={`Sandbags ${used} of ${budget} used${used >= budget ? ', no bags left' : ''}`}
      className={`flex items-center justify-between rounded-xl bg-sand/50 px-3 py-2 ${shakeKey > 0 ? 'animate-shake' : ''}`}
    >
      <span className="font-bold">
        Sandbags {used}/{budget}
      </span>
      <span className="flex gap-0.5" aria-hidden="true">
        {Array.from({ length: budget }, (_, i) => (
          <SandbagIcon key={i} className={`size-6 transition-opacity ${i < used ? 'opacity-25 grayscale' : ''}`} />
        ))}
      </span>
    </div>
  )
}
