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
      className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--radius-control)] border px-3 text-[13px] transition-colors duration-150 ${
        active
          ? 'border-action bg-action-subtle font-semibold text-ink'
          : 'border-line-strong bg-surface font-medium text-ink-secondary hover:border-ink-muted hover:bg-sunken'
      }`}
    >
      {label}
      <span className={`tabular ${active ? 'text-ink-secondary' : 'text-ink-muted'}`}>{count}</span>
    </button>
  )
}
