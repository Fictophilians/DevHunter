import { Sparkline, type WeekBucket } from '../charts/Sparkline'
import { StatusBadge } from '../applications/StatusBadge'
import type { Status } from '../../lib/api'

const sampleWeeks: WeekBucket[] = [
  { label: '12 Okt', count: 3 },
  { label: '19 Okt', count: 5 },
  { label: '26 Okt', count: 4 },
  { label: '02 Nov', count: 7 },
  { label: '09 Nov', count: 6 },
  { label: '16 Nov', count: 8 },
  { label: '23 Nov', count: 5 },
  { label: '30 Nov', count: 4 },
]

const statusMeaning: { status: Status; meaning: string }[] = [
  { status: 'APPLIED', meaning: 'Terkirim, menunggu kabar' },
  { status: 'INTERVIEW', meaning: 'Sedang di tahap wawancara' },
  { status: 'OFFER', meaning: 'Sudah ada tawaran' },
  { status: 'REJECTED', meaning: 'Ditutup, tetap tercatat' },
]

export function ProofSection() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="min-w-0 rounded-[var(--radius-panel)] border border-line bg-surface p-5 lg:col-span-7">
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h3 className="text-[15px] font-semibold text-ink">Lamaran per minggu</h3>
          <span className="mono-label text-ink-muted">8 minggu</span>
        </div>
        <Sparkline weeks={sampleWeeks} />
      </div>

      <div className="min-w-0 rounded-[var(--radius-panel)] border border-line bg-surface lg:col-span-5">
        <div className="flex items-baseline justify-between gap-3 border-b border-line px-5 py-4">
          <h3 className="text-[15px] font-semibold text-ink">Empat status</h3>
          <span className="mono-label text-ink-muted">wajib</span>
        </div>
        <ul className="divide-y divide-line">
          {statusMeaning.map(({ status, meaning }) => (
            <li key={status} className="flex items-center justify-between gap-3 px-5 py-3">
              <StatusBadge status={status} />
              <span className="truncate text-[13px] text-ink-secondary">{meaning}</span>
            </li>
          ))}
        </ul>
        <p className="border-t border-line px-5 py-3 text-xs leading-relaxed text-ink-muted">
          Warna tidak pernah jadi satu-satunya penanda — setiap status membawa labelnya sendiri.
        </p>
      </div>
    </div>
  )
}
