import { useEffect, useRef, useState } from 'react'

/** Native share sheet on phones, otherwise copy to the clipboard with a small toast. */
export function ShareButton({ text, className }: { text: string; className: string }) {
  const [toast, setToast] = useState('')
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const flash = (message: string) => {
    setToast(message)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(''), 2000)
  }

  async function share() {
    const mobile = window.matchMedia?.('(pointer: coarse)').matches
    if (mobile && typeof navigator.share === 'function') {
      try {
        await navigator.share({ text })
        return
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return // player closed the sheet
      }
    }
    try {
      await navigator.clipboard.writeText(text)
      flash('Copied!')
    } catch {
      flash("Couldn't copy")
    }
  }

  return (
    <div className="relative">
      <button type="button" onClick={share} className={className}>
        Share
      </button>
      <span
        role="status"
        className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 rounded-full bg-ink px-3 py-1 text-sm font-bold text-white transition-opacity ${toast ? 'opacity-100' : 'opacity-0'}`}
      >
        {toast}
      </span>
    </div>
  )
}
