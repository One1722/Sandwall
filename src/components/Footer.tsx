import { CONFIG } from '../config'

const YEAR = new Date().getFullYear()

interface Props {
  hasPass: boolean
  onOpenPass: (tab: 'get' | 'key') => void
}

const item = 'inline-flex h-9 items-center px-2 text-xs font-bold text-ink/80 underline'

/** Small legal/utility row, below the game panels. */
export function Footer({ hasPass, onOpenPass }: Props) {
  return (
    <footer className="flex flex-wrap items-center justify-center text-xs text-ink/80">
      <span className="px-2">
        &copy; {YEAR} {CONFIG.GAME_NAME}
      </span>
      <a href="/privacy.html" className={item}>
        Privacy
      </a>
      <a href="/terms.html" className={item}>
        Terms
      </a>
      <a href={`mailto:${CONFIG.CONTACT_EMAIL}`} className={item}>
        Contact
      </a>
      {!hasPass && (
        <>
          <button type="button" onClick={() => onOpenPass('get')} className={item}>
            Unlimited Pass
          </button>
          <button type="button" onClick={() => onOpenPass('key')} className={item}>
            Restore Pass
          </button>
        </>
      )}
    </footer>
  )
}
