import type { Status } from '../../lib/api'
import { CompanyAvatar } from '../applications/CompanyAvatar'
import { StatusBadge } from '../applications/StatusBadge'

type Row = {
  company: string
  role: string
  date: string
  status: Status
}

const rows: Row[] = [
  { company: 'Xendit', role: 'Fullstack Engineer', date: '06 Des', status: 'OFFER' },
  { company: 'Tokopedia', role: 'Backend Engineer', date: '03 Des', status: 'INTERVIEW' },
  { company: 'Bibit', role: 'Frontend Intern', date: '29 Nov', status: 'APPLIED' },
  { company: 'Traveloka', role: 'QA Engineer', date: '27 Nov', status: 'REJECTED' },
]

/**
 * A still of the real application list. Static and decorative — the hero copy
 * next to it carries the meaning, so the whole figure is hidden from assistive
 * technology instead of being announced as a duplicate list.
 */
export function ProductPanel({ caption = 'Klik status untuk memperbarui' }: { caption?: string }) {
  return (
    <figure aria-hidden="true" className="w-full max-w-[440px]">
      <div className="overflow-hidden rounded-[var(--radius-panel)] border border-line-strong bg-surface">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-sunken/60 px-4 py-2">
          <span className="mono-label text-ink-muted">devhunter / lamaran</span>
          <span className="mono-label text-ink-muted">{rows.length} baris</span>
        </div>

        <ul className="divide-y divide-line">
          {rows.map((row) => {
            const active = row.status === 'INTERVIEW'
            return (
              <li
                key={row.company}
                className={`flex items-center gap-3 border-l-2 px-4 py-3 ${
                  active ? 'border-action bg-sunken/50' : 'border-transparent'
                }`}
              >
                <CompanyAvatar name={row.company} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-ink">{row.role}</p>
                  <p className="truncate text-[11px] text-ink-muted">
                    {row.company}
                    <span className="hidden sm:inline"> · {row.date}</span>
                  </p>
                </div>
                <StatusBadge status={row.status} />
              </li>
            )
          })}
        </ul>

        <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-2">
          <span className="mono-label text-ink-muted">8 minggu terakhir</span>
          <span className="mono-label text-ink-muted">+ tambah</span>
        </div>
      </div>

      <figcaption className="mt-3 flex items-center gap-2">
        <span className="h-px w-6 bg-line-strong" />
        <span className="mono-label text-ink-muted">{caption}</span>
      </figcaption>
    </figure>
  )
}
