import { MAX_ATTEMPTS, isPerfect, type AttemptResult } from '../game/attempts'

interface Props {
  /** Attempts whose result the player has already seen. */
  attempts: readonly AttemptResult[]
}

function describe(a: AttemptResult | undefined): { colour: string; text: string } {
  if (!a) return { colour: 'bg-ink/15', text: 'not used' }
  if (!a.saved) return { colour: 'bg-castle', text: 'washed away' }
  if (isPerfect(a)) return { colour: 'bg-gold', text: 'perfect' }
  return { colour: 'bg-sea-deep', text: `castle saved, ${a.shells} of 3 shells` }
}

export function AttemptDots({ attempts }: Props) {
  return (
    <div className="flex items-center justify-center gap-2" role="list" aria-label="Attempts">
      {Array.from({ length: MAX_ATTEMPTS }, (_, i) => {
        const { colour, text } = describe(attempts[i])
        return (
          <span
            key={i}
            role="listitem"
            aria-label={`Attempt ${i + 1}: ${text}`}
            className={`size-3.5 rounded-full transition-colors ${colour}`}
          />
        )
      })}
    </div>
  )
}
