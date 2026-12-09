import { ExternalLink, Pencil, Trash2 } from 'lucide-react'
import type { Application, Status } from '../../lib/api'
import { avatarTone } from '../../lib/avatar'
import { StatusPillSelect } from './StatusPillSelect'

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

type Props = {
  apps: Application[]
  onStatus: (id: string, status: Status) => void
  onEdit: (app: Application) => void
  onDelete: (app: Application) => void
}

export function ApplicationTable({ apps, onStatus, onEdit, onDelete }: Props) {
  return (
    <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-card)]">
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">Daftar lamaran</caption>
        <thead>
          <tr className="border-b border-line bg-surface-muted/70 text-[11px] font-semibold uppercase tracking-[0.04em] text-ink-muted">
            <th scope="col" className="px-4 py-3">
              Posisi & Perusahaan
            </th>
            <th scope="col" className="px-4 py-3">
              Tanggal
            </th>
            <th scope="col" className="px-4 py-3">
              Status
            </th>
            <th scope="col" className="px-4 py-3 text-right">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {apps.map((app) => (
            <tr key={app.id} className="transition-colors duration-150 hover:bg-surface-muted/40">
              <td className="px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-xs font-semibold ${avatarTone(app.company)}`}
                  >
                    {app.company.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{app.role}</p>
                    <p className="truncate text-xs text-ink-secondary">
                      {app.company}
                      {app.notes && <span className="text-ink-muted"> · {app.notes}</span>}
                    </p>
                  </div>
                </div>
              </td>
              <td className="whitespace-nowrap px-4 py-3">
                <time dateTime={app.appliedAt} className="tabular text-xs text-ink-muted">
                  {dateFormatter.format(new Date(app.appliedAt))}
                </time>
              </td>
              <td className="whitespace-nowrap px-4 py-3">
                <StatusPillSelect
                  id={`status-table-${app.id}`}
                  value={app.status}
                  label={`Ubah status ${app.role}`}
                  onChange={(next) => onStatus(app.id, next)}
                />
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                <div className="inline-flex items-center gap-1">
                  {app.link && (
                    <a
                      href={app.link}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={`Buka lowongan ${app.role} di ${app.company}`}
                      className="rounded-[var(--radius-control)] p-1.5 text-accent transition-colors duration-150 hover:bg-accent-subtle hover:text-accent-hover"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => onEdit(app)}
                    aria-label={`Edit ${app.role} di ${app.company}`}
                    className="cursor-pointer rounded-[var(--radius-control)] p-1.5 text-ink-muted transition-colors duration-150 hover:bg-surface-muted hover:text-ink-secondary"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(app)}
                    aria-label={`Hapus ${app.role} di ${app.company}`}
                    className="cursor-pointer rounded-[var(--radius-control)] p-1.5 text-ink-muted transition-colors duration-150 hover:bg-rejected-surface hover:text-rejected"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
