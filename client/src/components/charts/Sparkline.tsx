export type WeekBucket = {
  label: string
  count: number
}

export function Sparkline({ weeks }: { weeks: WeekBucket[] }) {
  const total = weeks.reduce((sum, w) => sum + w.count, 0)
  const latest = weeks[weeks.length - 1]?.count ?? 0

  if (total === 0) {
    return (
      <div className="flex h-44 items-center justify-center rounded-[var(--radius-control)] border border-dashed border-line bg-canvas/60 px-4 text-center text-sm text-ink-muted">
        Belum ada lamaran dalam 8 minggu terakhir.
      </div>
    )
  }

  const width = 420
  const height = 140
  const padX = 18
  const padY = 18
  const innerW = width - padX * 2
  const innerH = height - padY * 2
  const max = Math.max(...weeks.map((w) => w.count), 1)
  const stepX = weeks.length > 1 ? innerW / (weeks.length - 1) : innerW

  const points = weeks.map((w, i) => ({
    x: Math.round((padX + i * stepX) * 10) / 10,
    y: Math.round((padY + innerH - (w.count / max) * innerH) * 10) / 10,
    ...w,
  }))

  const linePoints = points.map((p) => `${p.x},${p.y}`).join(' ')
  const areaPoints = `${padX},${padY + innerH} ${linePoints} ${points[points.length - 1]!.x},${padY + innerH}`

  return (
    <div className="space-y-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-36 w-full overflow-visible"
        role="img"
        aria-label={`Tren lamaran 8 minggu terakhir: total ${total} lamaran, minggu ini ${latest} lamaran.`}
      >
        <line
          x1={padX}
          y1={padY + innerH / 2}
          x2={width - padX}
          y2={padY + innerH / 2}
          stroke="var(--color-line)"
          strokeDasharray="4 4"
        />
        <line
          x1={padX}
          y1={padY + innerH}
          x2={width - padX}
          y2={padY + innerH}
          stroke="var(--color-line)"
        />
        <polygon points={areaPoints} fill="var(--color-action-subtle)" />
        <polyline
          fill="none"
          stroke="var(--color-action)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={linePoints}
        />
        {points.map((p, idx) => {
          const isLast = idx === points.length - 1
          return (
            <circle
              key={p.label}
              cx={p.x}
              cy={p.y}
              r={isLast ? 4.5 : 3.5}
              fill={isLast ? 'var(--color-action)' : 'var(--color-surface)'}
              stroke="var(--color-action)"
              strokeWidth="2"
            />
          )
        })}
      </svg>

      <div className="grid grid-cols-8 gap-1 text-center">
        {weeks.map((w) => (
          <div key={w.label} className="min-w-0">
            <p className="tabular text-xs font-semibold text-ink">{w.count}</p>
            <p className="truncate text-[11px] text-ink-muted">{w.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
