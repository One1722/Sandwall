import { useState, type FormEvent } from 'react'
import { CONFIG } from '../config'
import { activateLicense, clearLicense } from '../lib/license'
import { useEntitlements } from '../state/entitlements'
import { CastleIcon } from './icons'
import { Modal } from './Modal'

export type PassTab = 'get' | 'key'

interface Props {
  tab: PassTab
  /** Shown above the key field, e.g. after returning from checkout. */
  notice?: string
  onClose: () => void
}

const PERKS = [
  'Unlimited practice boards',
  'The full archive: every past daily since puzzle #1',
  'Ad-free forever, should ads ever appear',
  'A gold flag on your castle (supporter perk)',
]

const primary =
  'grid h-12 w-full place-items-center rounded-2xl bg-sea-deep text-base font-extrabold text-white shadow-[0_3px_0_#3a86a3] active:translate-y-0.5'

function GetTab({ onHaveKey }: { onHaveKey: () => void }) {
  const link = 'underline'
  return (
    <>
      <ul className="flex flex-col gap-2">
        {PERKS.map((p) => (
          <li key={p} className="flex gap-2">
            <span aria-hidden="true" className="font-extrabold text-sea-deep">✓</span>
            <span>{p}</span>
          </li>
        ))}
      </ul>
      <div className="rounded-xl bg-sand/50 p-3 text-center">
        <div className="text-3xl font-extrabold">{CONFIG.PASS_PRICE_LABEL}</div>
        <div className="text-sm text-ink/80">One-time payment. No subscription. No account.</div>
      </div>
      {CONFIG.CHECKOUT_URL ? (
        <a href={CONFIG.CHECKOUT_URL} target="_blank" rel="noopener" className={primary}>
          Get the Unlimited Pass
        </a>
      ) : (
        <button type="button" disabled className={`${primary} opacity-60`}>
          Coming soon
        </button>
      )}
      <button type="button" onClick={onHaveKey} className="h-11 text-sm font-bold text-ink/80 underline">
        I already have a license key
      </button>
      <p className="text-center text-xs text-ink/70">
        <a href="/terms.html" target="_blank" rel="noopener" className={link}>Terms</a>
        {' · '}
        <a href="/privacy.html" target="_blank" rel="noopener" className={link}>Privacy</a>
      </p>
    </>
  )
}

function KeyTab({ notice }: { notice?: string }) {
  const { hasPass } = useEntitlements()
  const [key, setKey] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [justActivated, setJustActivated] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    const result = await activateLicense(key)
    setBusy(false)
    if (result.valid) setJustActivated(true)
    else setError(result.reason ?? 'That key was not accepted.')
  }

  if (hasPass) {
    return (
      <>
        <div className="flex flex-col items-center gap-2 rounded-xl bg-sand/50 p-4 text-center">
          <CastleIcon gold className="size-20" />
          <h3 className="text-xl font-extrabold">{justActivated ? 'Pass activated!' : 'Unlimited Pass active'}</h3>
          <p className="text-sm text-ink/80">Thank you for supporting Sandwall. Your castle flies a gold flag.</p>
        </div>
        <button
          type="button"
          onClick={() => confirm('Remove the Unlimited Pass from this device? You can restore it later with your key.') && clearLicense()}
          className="h-11 text-sm font-bold text-ink/70 underline"
        >
          Remove from this device
        </button>
      </>
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      {notice && <p className="rounded-xl bg-gold/30 p-3 font-bold">{notice}</p>}
      <label className="flex flex-col gap-1 font-bold">
        License key
        <input
          value={key}
          onChange={(e) => {
            setKey(e.target.value)
            setError('')
          }}
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX"
          aria-invalid={error ? true : undefined}
          aria-describedby="key-help key-error"
          className="h-12 rounded-xl border-2 border-sand-dark bg-white px-3 font-mono text-sm uppercase placeholder:text-ink/30"
        />
      </label>
      <p id="key-error" role="alert" className="min-h-5 text-sm font-bold text-castle">
        {error}
      </p>
      <button type="submit" disabled={busy} className={`${primary} disabled:opacity-60`}>
        {busy ? 'Checking…' : 'Activate'}
      </button>
      <p id="key-help" className="text-center text-sm text-ink/70">
        Your key is in your purchase email. Use it to restore the pass on any device.
      </p>
    </form>
  )
}

export function PassModal({ tab: initialTab, notice, onClose }: Props) {
  const [tab, setTab] = useState<PassTab>(initialTab)
  const tabs: { id: PassTab; label: string }[] = [
    { id: 'get', label: 'Get the Pass' },
    { id: 'key', label: 'Enter key' },
  ]

  return (
    <Modal title="Unlimited Pass" onClose={onClose}>
      <div role="tablist" className="grid grid-cols-2 gap-1 rounded-2xl bg-sand/50 p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`h-11 rounded-xl font-extrabold ${tab === t.id ? 'bg-white shadow' : 'text-ink/70'}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="flex flex-col gap-4">
        {tab === 'get' ? <GetTab onHaveKey={() => setTab('key')} /> : <KeyTab notice={notice} />}
      </div>
    </Modal>
  )
}
