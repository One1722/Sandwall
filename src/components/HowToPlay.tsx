import { MiniBoard } from './MiniBoard'
import { Modal } from './Modal'

const STEPS = [
  {
    title: 'Place sandbags',
    text: 'Tap sand to drop a sandbag, tap again to take it back. You only get a few, so build a smart wall.',
    rows: ['sssss', 'bb.bb', '..C.h', '.....'],
    label: 'A wall of sandbags with one gap',
  },
  {
    title: 'Release the tide',
    text: 'Water floods in from the sea in three waves, spreading through every gap. Rocks and sandbags stop it.',
    rows: ['sssss', 'bbwbb', '.www.', '..C.h'],
    label: 'Water seeping through the gap',
  },
  {
    title: 'Keep the castle dry',
    text: 'Save the castle to win. Keep the shells dry too for a perfect score.',
    rows: ['sssss', 'bbbbb', 'h.C.h', '.....'],
    label: 'A complete wall: castle and shells dry',
  },
]

export function HowToPlay({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="How to play" onClose={onClose}>
      <ol className="flex flex-col gap-4">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex items-center gap-3">
            <MiniBoard rows={s.rows} label={s.label} />
            <div>
              <h3 className="font-extrabold">
                {i + 1}. {s.title}
              </h3>
              <p className="text-sm text-ink/80">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="rounded-xl bg-sand/50 p-3 text-sm">
        You get <b>3 attempts</b> per day, and a <b>new puzzle every day</b>.
      </p>
      <button
        type="button"
        onClick={onClose}
        className="h-12 w-full rounded-2xl bg-sea-deep text-base font-extrabold text-white shadow-[0_3px_0_#3a86a3]"
      >
        Got it
      </button>
    </Modal>
  )
}
