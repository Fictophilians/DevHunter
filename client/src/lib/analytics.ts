import type { Application, Status } from './api'
import type { WeekBucket } from '../components/charts/Sparkline'

const weekLabelFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' })
const DAY_MS = 24 * 60 * 60 * 1000

function startOfMondayWeek(date: Date): Date {
  const day = date.getDay()
  const diffToMonday = day === 0 ? -6 : 1 - day
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + diffToMonday)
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
  const responded = counts.INTERVIEW + counts.OFFER + counts.REJECTED
  const responseRate = total === 0 ? 0 : Math.round((responded / total) * 100)

  const currentMonday = startOfMondayWeek(now)
  const firstMonday = new Date(
    currentMonday.getFullYear(),
    currentMonday.getMonth(),
    currentMonday.getDate() - 7 * 7,
  )
  const firstMondayUtc = Date.UTC(
    firstMonday.getFullYear(),
    firstMonday.getMonth(),
    firstMonday.getDate(),
  )

  const weeks: WeekBucket[] = Array.from({ length: 8 }, (_, idx) => {
    const monday = new Date(
      firstMonday.getFullYear(),
      firstMonday.getMonth(),
      firstMonday.getDate() + idx * 7,
    )
    return { label: weekLabelFmt.format(monday), count: 0 }
  })

  for (const app of apps) {
    const parsed = new Date(app.appliedAt)
    if (Number.isNaN(parsed.getTime())) continue
    const monday = startOfMondayWeek(parsed)
    const mondayUtc = Date.UTC(monday.getFullYear(), monday.getMonth(), monday.getDate())
    const idx = Math.round((mondayUtc - firstMondayUtc) / (7 * DAY_MS))
    if (idx >= 0 && idx < weeks.length) {
      weeks[idx]!.count += 1
    }
  }

  const recent = [...apps]
    .sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime())
    .slice(0, 5)

  return { total, counts, responseRate, weeks, recent }
}
