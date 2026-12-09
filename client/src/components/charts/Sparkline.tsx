export type WeekBucket = {
  label: string
  count: number
}

const WIDTH = 480
const HEIGHT = 168
const PAD = { left: 28, right: 10, top: 14, bottom: 10 }

export function Sparkline({ weeks }: { weeks: WeekBucket[] }) {
  const total = weeks.reduce((sum, w) => sum + w.count, 0)
  const latest = weeks[weeks.length - 1]?.count ?? 0

  if (total === 0) {
    return (
      <div className="flex h-44 items-center justify-center rounded-[var(--radius-control)] border border-dashed border-line-strong bg-sunken/60 px-4 text-center text-sm text-ink-secondary">
        Belum ada lamaran dalam 8 minggu terakhir.
      </div>
    )
  }

  const innerW = WIDTH - PAD.left - PAD.right
  const innerH = HEIGHT - PAD.top - PAD.bottom
  const max = Math.max(...weeks.map((w) => w.count), 1)
  const stepX = weeks.length > 1 ? innerW / (weeks.length - 1) : innerW

  const yFor = (value: number) => PAD.top + innerH - (value / max) * innerH
  const points = weeks.map((w, i) => ({
    x: Math.round((PAD.left + i * stepX) * 10) / 10,
    y: Math.round(yFor(w.count) * 10) / 10,
    ...w,
  }))

  const baseline = PAD.top + innerH
  const linePoints = points.map((p) => `${p.x},${p.y}`).join(' ')
  const areaPoints = `${PAD.left},${baseline} ${linePoints} ${points[points.length - 1]!.x},${baseline}`
  const gridValues = [...new Set([max, Math.max(1, Math.round(max / 2)), 0])]

  return (
    <div className="space-y-3">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-40 w-full overflow-visible"
        role="img"
        aria-label={`Tren lamaran 8 minggu terakhir: total ${total} lamaran, minggu ini ${latest} lamaran.`}
      >
        {gridValues.map((value) => (
          <g key={value}>
            <line
              x1={PAD.left}
              y1={yFor(value)}
              x2={WIDTH - PAD.right}
              y2={yFor(value)}
              stroke={value === 0 ? 'var(--color-line-strong)' : 'var(--color-line)'}
              strokeDasharray={value === 0 ? undefined : '2 4'}
            />
            <text
              x={PAD.left - 8}
              y={yFor(value) + 3}
              textAnchor="end"
              className="font-mono"
              fontSize="9"
              fill="var(--color-ink-muted)"
            >
              {value}
            </text>
          </g>
        ))}

        <polygon points={areaPoints} fill="var(--color-brand)" fillOpacity="0.06" />
        <polyline
          fill="none"
          stroke="var(--color-brand)"
          strokeWidth="2"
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
              r={isLast ? 4 : 2.5}
              fill={isLast ? 'var(--color-brand)' : 'var(--color-surface)'}
              stroke="var(--color-brand)"
              strokeWidth={isLast ? 2 : 1.5}
            />
          )
        })}
      </svg>

      <div className="grid grid-cols-8 gap-1 text-center">
        {weeks.map((w, idx) => (
          <div key={w.label} className="min-w-0">
            <p
              className={`tabular text-[11px] font-semibold ${
                idx === weeks.length - 1 ? 'text-ink' : 'text-ink-secondary'
              }`}
            >
              {w.count}
            </p>
            <p className="truncate text-[10px] text-ink-muted">{w.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
