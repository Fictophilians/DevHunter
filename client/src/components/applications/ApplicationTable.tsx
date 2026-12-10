import { ExternalLink, Pencil, Trash2 } from 'lucide-react'
import type { Application, Status } from '../../lib/api'
import { CompanyAvatar } from './CompanyAvatar'
import { StatusPillSelect } from './StatusPillSelect'

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

type Props = {
  apps: Application[]
  enteringIds?: Set<string>
  leavingIds?: Set<string>
  onRowEnterEnd?: (id: string) => void
  onRowLeaveEnd?: (id: string) => void
  onStatus: (id: string, status: Status) => void
  onEdit: (app: Application) => void
  onDelete: (app: Application) => void
}

export function ApplicationTable({
  apps,
  enteringIds,
  leavingIds,
  onRowEnterEnd,
  onRowLeaveEnd,
  onStatus,
  onEdit,
  onDelete,
}: Props) {
  return (
    <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-surface">
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">Daftar lamaran</caption>
        <thead>
          <tr className="mono-label border-b border-line bg-sunken/70 text-ink-muted">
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
          {apps.map((app) => {
            const leaving = leavingIds?.has(app.id) ?? false
            const entering = enteringIds?.has(app.id) ?? false
            const motionClass = leaving
              ? 'animate-leave-card'
              : entering
                ? 'animate-enter'
                : ''
            return (
              <tr
                key={app.id}
                data-state={leaving ? 'leaving' : undefined}
                onAnimationEnd={(e) => {
                  if (e.target !== e.currentTarget) return
                  if (leaving && e.animationName === 'card-leave') onRowLeaveEnd?.(app.id)
                  if (entering && e.animationName === 'card-enter') onRowEnterEnd?.(app.id)
                }}
                className={`transition-ui hover:bg-sunken/40 ${motionClass}`}
              >
              <td className="px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <CompanyAvatar name={app.company} size="sm" />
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
                <div className="inline-flex items-center">
                  {app.link && (
                    <a
                      href={app.link}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={`Buka lowongan ${app.role} di ${app.company}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] text-action transition-ui hover:bg-action-subtle hover:text-action-hover"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => onEdit(app)}
                    aria-label={`Edit ${app.role} di ${app.company}`}
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[var(--radius-control)] text-ink-muted transition-ui hover:bg-sunken hover:text-ink-secondary"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(app)}
                    aria-label={`Hapus ${app.role} di ${app.company}`}
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[var(--radius-control)] text-ink-muted transition-ui hover:bg-rejected-surface hover:text-rejected"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </td>
            </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
