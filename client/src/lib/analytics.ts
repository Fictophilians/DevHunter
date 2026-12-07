import type { Application, Status } from './api'
import type { WeekBucket } from '../components/charts/Sparkline'

const weekLabelFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' })
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

function startOfMondayWeek(date: Date): number {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const day = d.getDay()
  const diffToMonday = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diffToMonday)
  return d.getTime()
}

export function computeDashboardStats(apps: Application[], now = new Date()) {
  const counts: Record<Status, number> = {
    APPLIED: 0,
    INTERVIEW: 0,
    OFFER: 0,
    REJECTED: 0,
  }

  for (const app of apps) {
    counts[app.status] += 1
  }

  const total = apps.length
  const responded = counts.INTERVIEW + counts.OFFER
  const responseRate = total === 0 ? 0 : Math.round((responded / total) * 100)

  const currentWeekStart = startOfMondayWeek(now)
  const firstWeekStart = currentWeekStart - 7 * WEEK_MS
  const weeks: WeekBucket[] = Array.from({ length: 8 }, (_, idx) => ({
    label: weekLabelFmt.format(new Date(firstWeekStart + idx * WEEK_MS)),
    count: 0,
  }))

  for (const app of apps) {
    const appWeekStart = startOfMondayWeek(new Date(app.appliedAt))
    const idx = Math.round((appWeekStart - firstWeekStart) / WEEK_MS)
    if (idx >= 0 && idx < weeks.length) {
      weeks[idx]!.count += 1
    }
  }

  const recent = [...apps]
    .sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime())
    .slice(0, 5)

  return { total, counts, responseRate, weeks, recent }
}
