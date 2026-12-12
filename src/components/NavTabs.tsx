export type View = 'daily' | 'practice' | 'archive'

const TABS: { view: View; label: string }[] = [
  { view: 'daily', label: 'Daily' },
  { view: 'practice', label: 'Practice' },
  { view: 'archive', label: 'Archive' },
]

export function NavTabs({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  return (
    <nav aria-label="Game mode" className="glass grid grid-cols-3 gap-1 rounded-2xl p-1">
      {TABS.map((t) => (
        <button
          key={t.view}
          type="button"
          aria-current={t.view === view ? 'page' : undefined}
          onClick={() => onChange(t.view)}
          className={`h-11 rounded-xl text-base font-extrabold transition-colors ${
            t.view === view ? 'bg-sea-deep text-white shadow-[0_2px_0_#3a86a3]' : 'text-ink/70 active:bg-sand'
          }`}
        >
          {t.label}
        </button>
      ))}
    </nav>
  )
}
