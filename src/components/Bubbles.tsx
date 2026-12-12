import type { CSSProperties } from 'react'

// Fixed, pseudo-random-looking layout (no Math.random in render).
const BUBBLES = Array.from({ length: 20 }, (_, i) => ({
  left: 3 + ((i * 37) % 94),
  size: 8 + ((i * 7) % 14),
  delay: 600 + ((i * 130) % 1200),
  duration: 2200 + ((i * 211) % 1400),
  drift: ((i * 53) % 41) - 20,
}))

/** A light shower of foam bubbles for a perfect wall. Hidden for reduced motion. */
export function Bubbles() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 overflow-hidden motion-reduce:hidden">
      {BUBBLES.map((b, i) => (
        <span
          key={i}
          className="absolute bottom-0 animate-bubble rounded-full bg-white/60 ring-1 ring-white"
          style={
            {
              left: `${b.left}%`,
              width: b.size,
              height: b.size,
              animationDelay: `${b.delay}ms`,
              animationDuration: `${b.duration}ms`,
              '--drift': `${b.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
