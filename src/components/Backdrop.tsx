import type { CSSProperties } from 'react'

/**
 * Full-screen coastal scene: sky, sun, drifting clouds, gulls, a distant horizon and gently rolling waves.
 * Pure CSS + inline SVG, sized in %/vw/vh/clamp so it stays crisp from phones to ultrawide monitors.
 * Decorative only: never intercepts taps. Animations are skipped for reduced-motion users (motion-safe:).
 */

const CLOUD_PATH = 'M20 42a14 14 0 0 1 8-25 18 18 0 0 1 34-4 15 15 0 0 1 24 8 12 12 0 0 1 4 21z'

function Cloud({ className, style }: { className: string; style: CSSProperties }) {
  return (
    <svg viewBox="0 0 100 50" className={`absolute motion-safe:animate-drift ${className}`} style={style}>
      <path d={CLOUD_PATH} fill="#fff" opacity=".85" />
    </svg>
  )
}

function Gull({ className, style }: { className: string; style: CSSProperties }) {
  return (
    <svg viewBox="0 0 30 12" className={`absolute motion-safe:animate-bob ${className}`} style={style}>
      <path d="M1 9Q7 0 15 8Q23 0 29 9" fill="none" stroke="#3b3a36" strokeOpacity=".4" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

/** One seamless wave strip: a 720-unit tile repeated across a container wider than the screen, slid sideways. */
const waveImage = (fill: string, crest?: string) => {
  const line = 'M0 40Q90 0 180 40T360 40T540 40T720 40'
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 720 100' preserveAspectRatio='none'>` +
    `<path d='${line}V100H0Z' fill='${fill}'/>` +
    (crest ? `<path d='${line}' fill='none' stroke='${crest}' stroke-width='5' stroke-linecap='round'/>` : '') +
    `</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

interface WaveLayer {
  fill: string
  crest?: string
  /** Width of one wavelength in px. */
  tile: number
  seconds: number
  reverse?: boolean
  height: string
  bottom: string
}

const WAVES: WaveLayer[] = [
  { fill: '#a9dae9', tile: 900, seconds: 34, height: 'clamp(3.5rem, 15vh, 10rem)', bottom: 'clamp(1.5rem, 7vh, 5rem)' },
  { fill: '#7cc6de', crest: '#ffffffaa', tile: 640, seconds: 26, reverse: true, height: 'clamp(3rem, 12vh, 8rem)', bottom: 'clamp(0.5rem, 3.5vh, 2.5rem)' },
  { fill: '#4fa3c4', crest: '#ffffffcc', tile: 480, seconds: 18, height: 'clamp(2.5rem, 9vh, 6rem)', bottom: '0px' },
]

function Wave({ layer }: { layer: WaveLayer }) {
  const style = {
    '--w': `${layer.tile}px`,
    left: 0,
    bottom: layer.bottom,
    height: layer.height,
    width: `calc(100% + ${layer.tile}px)`,
    backgroundImage: waveImage(layer.fill, layer.crest),
    backgroundSize: `${layer.tile}px 100%`,
    backgroundRepeat: 'repeat-x',
    animationDuration: `${layer.seconds}s`,
    animationDirection: layer.reverse ? 'reverse' : 'normal',
  } as CSSProperties
  return <div className="absolute will-change-transform motion-safe:animate-wave" style={style} />
}

export function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none">
      {/* Sky: soft blue fading to a warm glow at the horizon */}
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(to bottom, #bfe3f2 0%, #dff1f6 30%, #fdf3df 58%, #fbe7c8 60%)' }}
      />
      {/* Sun with a soft halo */}
      <div
        className="absolute top-[9%] right-[12%] aspect-square w-[clamp(4rem,11vmin,8rem)] rounded-full"
        style={{ background: 'radial-gradient(circle, #fffbe6 0 28%, #ffeeb4 42%, #ffe9a622 62%, transparent 72%)' }}
      />

      <Cloud className="top-[7%] left-[6%] w-[clamp(6rem,16vw,15rem)]" style={{ animationDuration: '70s' }} />
      <Cloud className="top-[20%] left-[52%] w-[clamp(5rem,12vw,11rem)] opacity-80" style={{ animationDuration: '55s', animationDelay: '-20s' }} />
      <Cloud className="top-[34%] left-[22%] w-[clamp(4rem,9vw,8rem)] opacity-70" style={{ animationDuration: '85s', animationDelay: '-40s' }} />
      <Gull className="top-[16%] left-[34%] w-[clamp(1.2rem,2.6vw,2.4rem)]" style={{ animationDuration: '3.6s' }} />
      <Gull className="top-[21%] left-[39%] w-[clamp(0.9rem,2vw,1.8rem)]" style={{ animationDuration: '4.4s', animationDelay: '-1.5s' }} />
      <Gull className="top-[12%] left-[74%] w-[clamp(1rem,2.2vw,2rem)]" style={{ animationDuration: '5s', animationDelay: '-2.5s' }} />

      {/* Distant sea: from the horizon (60% down) to the bottom, plus a faint far island */}
      <div
        className="absolute inset-x-0 bottom-0 h-[40%]"
        style={{ background: 'linear-gradient(to bottom, #cde9f1 0%, #9fd3e4 35%, #7cc6de 100%)' }}
      />
      <svg viewBox="0 0 200 20" preserveAspectRatio="none" className="absolute bottom-[40%] left-[8%] h-[3vh] w-[24vw]">
        <path d="M0 20Q30 2 70 8T130 10Q160 4 200 20z" fill="#b6d9e6" />
      </svg>
      <div className="absolute inset-x-0 bottom-[40%] h-px bg-white/70" />

      {WAVES.map((layer) => (
        <Wave key={layer.tile} layer={layer} />
      ))}
    </div>
  )
}
