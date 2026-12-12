interface Props {
  flooding: boolean
  onClick: () => void
}

export function TideButton({ flooding, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={flooding}
      className="h-14 w-full rounded-2xl bg-sea-deep text-lg font-extrabold text-white shadow-[0_4px_0_#3a86a3]
        transition-transform enabled:active:translate-y-0.5 enabled:active:shadow-[0_2px_0_#3a86a3] disabled:opacity-60"
    >
      {flooding ? 'The tide is coming in…' : 'Release the Tide'}
    </button>
  )
}
