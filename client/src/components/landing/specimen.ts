import type { Application, Status } from '../../lib/api'
import { computeDashboardStats } from '../../lib/analytics'

const DAY_MS = 24 * 60 * 60 * 1000

type Seed = {
  company: string
  role: string
  status: Status
  /** Days before the specimen is built, so labels and weeks never go stale. */
  daysAgo: number
}

/*
 * One invented dataset behind every number on the landing page. The hero
 * specimen, the chart, and the KPI strip all derive from these twelve rows
 * through the same statistics the real dashboard uses, so the counts, the
 * response rate, and the weekly buckets cannot contradict each other.
 */
const seeds: Seed[] = [
  { company: 'Xendit', role: 'Fullstack Engineer', status: 'OFFER', daysAgo: 1 },
  { company: 'Tokopedia', role: 'Backend Engineer', status: 'INTERVIEW', daysAgo: 4 },
  { company: 'Bibit', role: 'Frontend Intern', status: 'APPLIED', daysAgo: 8 },
  { company: 'Traveloka', role: 'QA Engineer', status: 'REJECTED', daysAgo: 12 },
  { company: 'OVO', role: 'Frontend Developer', status: 'APPLIED', daysAgo: 16 },
  { company: 'KoinWorks', role: 'Backend Engineer', status: 'APPLIED', daysAgo: 20 },
  { company: 'DANA', role: 'QA Engineer', status: 'INTERVIEW', daysAgo: 25 },
  { company: 'Amartha', role: 'Data Analyst', status: 'APPLIED', daysAgo: 30 },
  { company: 'Pintu', role: 'Mobile Developer', status: 'REJECTED', daysAgo: 35 },
  { company: 'Jenius', role: 'Software Engineer', status: 'APPLIED', daysAgo: 40 },
  { company: 'Halodoc', role: 'Frontend Engineer', status: 'INTERVIEW', daysAgo: 44 },
  { company: 'Ruangguru', role: 'QA Engineer', status: 'APPLIED', daysAgo: 47 },
]

const builtAt = new Date()

export const specimenApplications: Application[] = seeds.map((seed, index) => {
  const appliedAt = new Date(builtAt.getTime() - seed.daysAgo * DAY_MS).toISOString()
  return {
    id: `specimen-${index + 1}`,
    company: seed.company,
    role: seed.role,
    status: seed.status,
    link: null,
    notes: null,
    appliedAt,
    createdAt: appliedAt,
    updatedAt: appliedAt,
  }
})

/** Derived once at module load, with the same clock that stamped the rows. */
export const specimenStats = computeDashboardStats(specimenApplications, builtAt)

export const specimenDateFmt = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
})
