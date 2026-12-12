import { Component, type ErrorInfo, type ReactNode } from 'react'
import { resetGameData } from '../state/storage'

interface State {
  failed: boolean
}

/** Last line of defence: a render crash (or corrupt saved data) shows this instead of a blank page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  reset = () => {
    const ok = window.confirm(
      'Reset game data? This clears your progress, stats and settings on this device. Your Unlimited Pass license key is kept.',
    )
    if (!ok) return
    resetGameData()
    location.reload()
  }

  render() {
    if (!this.state.failed) return this.props.children
    const btn = 'h-12 rounded-2xl px-5 text-base font-extrabold'
    return (
      <main className="grid min-h-dvh place-items-center bg-[#dff1f6] p-4 text-ink">
        <div role="alert" className="flex w-full max-w-sm flex-col gap-3 rounded-2xl bg-paper p-5 text-center shadow-lg">
          <h1 className="text-2xl font-extrabold">Something washed out</h1>
          <p className="text-sm text-ink/80">Sandwall hit an unexpected error. Reloading usually fixes it.</p>
          <button type="button" onClick={() => location.reload()} className={`${btn} bg-sea-ink text-white`}>
            Reload
          </button>
          <button type="button" onClick={this.reset} className={`${btn} bg-sand`}>
            Reset game data
          </button>
        </div>
      </main>
    )
  }
}
