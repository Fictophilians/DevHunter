type Props = {
  label: string
  count: number
  active: boolean
  onClick: () => void
}

export function Chip({ label, count, active, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors duration-150 ${
        active
          ? 'border-accent bg-accent-subtle text-accent-ink'
          : 'border-line bg-surface text-ink-secondary hover:border-line-strong hover:bg-surface-muted'
      }`}
    >
      {label}
      <span className={active ? 'text-accent-ink/70' : 'text-ink-muted'}>{count}</span>
    </button>
  )
}
