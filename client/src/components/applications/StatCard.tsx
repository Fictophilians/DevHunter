type Props = {
  label: string
  value: number | string
  tone?: string
}

export function StatCard({ label, value, tone = 'text-ink' }: Props) {
  return (
    <div className="rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
      <p className="text-[12px] font-medium uppercase tracking-[0.04em] text-ink-muted">{label}</p>
      <p className={`tabular mt-1.5 text-[30px] font-semibold leading-9 tracking-[-0.02em] ${tone}`}>
        {value}
      </p>
    </div>
  )
}
