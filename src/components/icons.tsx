import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const base = { viewBox: '0 0 32 32', 'aria-hidden': true, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

/** Sandcastle: crenellated keep, two side towers, arched door and a flag (gold for Unlimited Pass holders). */
export function CastleIcon({ gold, ...props }: IconProps & { gold?: boolean }) {
  return (
    <svg {...base} {...props}>
      <path d="M16 3v8" className="stroke-ink" strokeWidth="1.6" fill="none" />
      <path
        d="M16.8 3.6 23 5.8l-6.2 2.2z"
        className={gold ? 'fill-gold stroke-ink' : 'fill-sea-deep'}
        strokeWidth={gold ? 0.9 : undefined}
      />
      <path d="M11 29V15h-.5v-3.5h3V13h2V11.5h3V13h2v-1.5h3V15H21v14z" className="fill-castle stroke-ink" strokeWidth="1.4" />
      <path d="M3 29V19h-.5v-3h3V17h2v-1h3v3H10v10z" className="fill-castle stroke-ink" strokeWidth="1.4" />
      <path d="M29 29V19h.5v-3h-3V17h-2v-1h-3v3H22v10z" className="fill-castle stroke-ink" strokeWidth="1.4" />
      <path d="M14 29v-5a2 2 0 0 1 4 0v5z" className="fill-ink" />
    </svg>
  )
}

/** Spiral seashell. */
export function ShellIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M22 22.5 28 27l-8 .5z" className="fill-shell stroke-ink" strokeWidth="1.4" />
      <circle cx="16" cy="15" r="11" className="fill-shell stroke-ink" strokeWidth="1.4" />
      <path
        d="M16 15c0-1.4 2-1.4 2 0s-.6 3-2.6 3-4-1.8-4-4.2 2.2-5.2 5.6-5.2 6.6 2.8 6.6 6.4"
        fill="none"
        className="stroke-ink"
        strokeWidth="1.4"
        opacity=".7"
      />
    </svg>
  )
}

/** Rounded boulder. */
export function RockIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path
        d="M5 26c-1.6-5 1.4-11.5 7-13.2 5.4-1.6 11.4 1.4 13 6.2.8 2.4.4 5-1.6 6.4-.8.5-1.6.6-2.6.6H8c-1.4 0-2.6-.2-3-.0z"
        className="fill-rock stroke-ink"
        strokeWidth="1.4"
      />
      <path d="M10 17.5c1-1.8 2.8-2.8 4.6-3" fill="none" stroke="#fff" strokeWidth="1.6" opacity=".55" />
    </svg>
  )
}

/** Plump sandbag with a tied neck. */
export function SandbagIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path
        d="M10.5 10.5C7 14 4.5 19 5.6 24c.8 3.4 4 4.5 10.4 4.5s9.6-1.1 10.4-4.5c1.1-5-1.4-10-4.9-13.5z"
        className="fill-bag stroke-ink"
        strokeWidth="1.4"
      />
      <path d="M10.5 10.5 12 6.5h8l1.5 4z" className="fill-sand-dark stroke-ink" strokeWidth="1.4" />
      <path d="M10.6 10.6c3.4 1.2 7.4 1.2 10.8 0" fill="none" className="stroke-ink" strokeWidth="1.4" />
      <path d="M10 19.5c2 1.2 4 1.8 6 1.8s4-.6 6-1.8" fill="none" stroke="#fff" strokeWidth="1.4" opacity=".5" />
    </svg>
  )
}

/** Little wave for sea tiles. */
export function WaveIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path
        d="M5 15c2.2-3 4.4-3 6.6 0s4.4 3 6.6 0 4.4-3 6.6 0M8 22c1.8-2.4 3.6-2.4 5.4 0s3.6 2.4 5.4 0 3.6-2.4 5.4 0"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        opacity=".55"
      />
    </svg>
  )
}

/* Header icons: 24px outline style. */
const outline = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

export function HelpIcon(props: IconProps) {
  return (
    <svg {...outline} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8M12 17h.01" />
    </svg>
  )
}

export function StatsIcon(props: IconProps) {
  return (
    <svg {...outline} {...props}>
      <path d="M5 20V12M12 20V5M19 20v-5" />
    </svg>
  )
}

export function SoundIcon(props: IconProps) {
  return (
    <svg {...outline} {...props}>
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />
    </svg>
  )
}

export function MutedIcon(props: IconProps) {
  return (
    <svg {...outline} {...props}>
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5" />
    </svg>
  )
}

/** Four-point sparkle for saved shells. */
export function SparkleIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M16 2c1.2 7.2 3.8 11.2 14 14-10.2 2.8-12.8 6.8-14 14-1.2-7.2-3.8-11.2-14-14C12.2 13.2 14.8 9.2 16 2z" className="fill-gold stroke-white" strokeWidth="1.5" />
    </svg>
  )
}

export function LockIcon(props: IconProps) {
  return (
    <svg {...outline} {...props}>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  )
}
