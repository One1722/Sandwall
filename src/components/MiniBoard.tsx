import { CastleIcon, SandbagIcon, ShellIcon } from './icons'

/** Tiny illustrative board. s = sea, w = water, . = sand, b = sandbag, C = castle, h = shell. */
export function MiniBoard({ rows, label }: { rows: string[]; label: string }) {
  const fill: Record<string, string> = { s: 'fill-sea-deep', w: 'fill-sea', '.': 'fill-sand' }
  return (
    <svg viewBox={`0 0 ${rows[0].length * 10} ${rows.length * 10}`} role="img" aria-label={label} className="w-28 shrink-0 rounded-lg">
      {rows.flatMap((row, y) =>
        [...row].map((ch, x) => {
          const pos = { x: x * 10, y: y * 10 }
          const size = { width: 9.4, height: 9.4 }
          return (
            <g key={`${x},${y}`}>
              <rect {...pos} {...size} rx="1.5" className={fill[ch] ?? 'fill-sand'} />
              {ch === 'b' && <SandbagIcon {...pos} {...size} />}
              {ch === 'C' && <CastleIcon {...pos} {...size} />}
              {ch === 'h' && <ShellIcon {...pos} {...size} />}
            </g>
          )
        }),
      )}
    </svg>
  )
}
