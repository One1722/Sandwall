/** Pure Web Audio synthesis: no audio files. The context is created lazily and resumed on the first user gesture. */
import { getItem, setItem } from '../state/storage'

export type SoundName =
  | 'bagPlace'
  | 'bagRemove'
  | 'noBags'
  | 'foghorn'
  | 'wave'
  | 'shellSaved'
  | 'castleSaved'
  | 'washedAway'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let noise: AudioBuffer | null = null
let muted = getItem<boolean>('muted') === true

export const isMuted = () => muted

export function setMuted(value: boolean) {
  muted = value
  setItem('muted', value)
}

function ensure(): AudioContext | null {
  if (ctx) return ctx
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  ctx = new Ctor()
  master = ctx.createGain()
  master.gain.value = 0.5 // modest volume
  master.connect(ctx.destination)
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate) // 1s of white noise, reused
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  return ctx
}

// Browsers block audio until a gesture: create + resume on the first pointerdown/keydown anywhere.
function unlock() {
  void ensure()?.resume()
  window.removeEventListener('pointerdown', unlock)
  window.removeEventListener('keydown', unlock)
}
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)
}

/* ---------- building blocks (all take absolute start time t in seconds) ---------- */

/** Gain node with a quick attack and an exponential decay to silence at t + dur. */
function envelope(c: AudioContext, t: number, dur: number, peak: number, attack = 0.005): GainNode {
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(peak, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  g.connect(master!)
  return g
}

function osc(c: AudioContext, type: OscillatorType, f0: number, f1: number, t: number, dur: number, peak: number, attack = 0.005, out?: AudioNode) {
  const o = c.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(f0, t)
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur)
  const g = envelope(c, t, dur, peak, attack)
  if (out) {
    o.connect(out)
    out.connect(g)
  } else {
    o.connect(g)
  }
  o.start(t)
  o.stop(t + dur + 0.05)
}

function hiss(c: AudioContext, kind: BiquadFilterType, f0: number, f1: number, t: number, dur: number, peak: number, attack = 0.005, q = 0.7) {
  const s = c.createBufferSource()
  s.buffer = noise
  const f = c.createBiquadFilter()
  f.type = kind
  f.Q.value = q
  f.frequency.setValueAtTime(f0, t)
  f.frequency.exponentialRampToValueAtTime(f1, t + dur)
  s.connect(f)
  f.connect(envelope(c, t, dur, peak, attack))
  s.start(t)
  s.stop(t + dur)
}

const bell = (c: AudioContext, freq: number, t: number, peak: number) => {
  osc(c, 'sine', freq, freq, t, 0.6, peak)
  osc(c, 'sine', freq * 2.76, freq * 2.76, t, 0.25, peak * 0.3)
}

/* ---------- the sounds. `n` = shell index (shellSaved) or 1 for a perfect run (castleSaved) ---------- */

const SOUNDS: Record<SoundName, (c: AudioContext, t: number, n: number) => void> = {
  bagPlace(c, t) {
    osc(c, 'sine', 130, 55, t, 0.14, 0.9)
    hiss(c, 'lowpass', 700, 300, t, 0.08, 0.35)
  },
  bagRemove(c, t) {
    osc(c, 'sine', 240, 150, t, 0.08, 0.5)
    hiss(c, 'lowpass', 1400, 700, t, 0.05, 0.2)
  },
  noBags(c, t) {
    osc(c, 'triangle', 300, 280, t, 0.06, 0.25)
    osc(c, 'triangle', 300, 280, t + 0.1, 0.06, 0.25)
  },
  foghorn(c, t) {
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 380
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.45, t + 0.4) // slow attack
    g.gain.setValueAtTime(0.45, t + 0.8)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2)
    lp.connect(g)
    g.connect(master!)
    for (const [type, f] of [['sawtooth', 98], ['triangle', 103.5]] as const) {
      const o = c.createOscillator()
      o.type = type
      o.frequency.value = f
      o.connect(lp)
      o.start(t)
      o.stop(t + 1.25)
    }
  },
  wave(c, t) {
    hiss(c, 'bandpass', 1800, 300, t, 0.7, 0.5, 0.25, 0.8)
  },
  shellSaved(c, t, n) {
    bell(c, [880, 1109, 1319][n] ?? 1319, t, 0.3)
  },
  castleSaved(c, t, n) {
    ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => osc(c, 'triangle', f, f, t + i * 0.1, 0.45, 0.28))
    if (n === 1) [2093, 2637, 3136, 4186].forEach((f, i) => bell(c, f, t + 0.5 + i * 0.07, 0.12)) // sparkle tail
  },
  washedAway(c, t) {
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 800
    osc(c, 'triangle', 330, 110, t, 0.9, 0.35, 0.03, lp)
  },
}

/** Play a sound (no-op when muted or unsupported). `delay` is in seconds. */
export function play(name: SoundName, n = 0, delay = 0) {
  if (muted) return
  const c = ensure()
  if (!c) return
  if (c.state === 'suspended') void c.resume()
  SOUNDS[name](c, c.currentTime + delay, n)
}
