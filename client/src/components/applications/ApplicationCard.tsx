import { Building2, ExternalLink, Pencil, Trash2 } from 'lucide-react'
import { STATUSES, type Application, type Status } from '../../lib/api'
import { statusTone } from '../../lib/status'
import { avatarTone } from '../../lib/avatar'

const dateFormatter = new Intl.DateTimeFormat('id-ID')

type Props = {
  app: Application
  onStatus: (id: string, status: Status) => void
  onEdit: (app: Application) => void
  onDelete: (app: Application) => void
}

export function ApplicationCard({ app, onStatus, onEdit, onDelete }: Props) {
  const tone = statusTone[app.status]
  const avatar = avatarTone(app.company)

  return (
    <article className="group flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-[var(--shadow-card)] transition-[box-shadow,border-color] duration-150 hover:border-line-strong hover:shadow-[var(--shadow-raised)] focus-within:shadow-[var(--shadow-raised)]">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-sm font-semibold ${avatar}`}
        >
          {app.company.charAt(0).toUpperCase()}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-semibold leading-[22px] text-ink">{app.role}</h3>
          <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-ink-muted">
            <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{app.company}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={app.appliedAt}>{dateFormatter.format(new Date(app.appliedAt))}</time>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-0.5 transition-opacity duration-150 focus-within:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          <button
            type="button"
            onClick={() => onEdit(app)}
            aria-label={`Edit ${app.role} di ${app.company}`}
            className="rounded-[var(--radius-control)] p-1.5 text-ink-muted transition-colors duration-150 hover:bg-surface-muted hover:text-ink-secondary"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(app)}
            aria-label={`Hapus ${app.role} di ${app.company}`}
            className="rounded-[var(--radius-control)] p-1.5 text-ink-muted transition-colors duration-150 hover:bg-rejected-surface hover:text-rejected"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {app.notes && (
        <p className="line-clamp-2 text-[13px] leading-[18px] text-ink-secondary">{app.notes}</p>
      )}

      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium ${tone.surface} ${tone.text} ${tone.border}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} aria-hidden="true" />
          {tone.label}
        </span>

        <label className="sr-only" htmlFor={`status-${app.id}`}>
          Ubah status {app.role}
        </label>
        <select
          id={`status-${app.id}`}
          value={app.status}
          onChange={(e) => onStatus(app.id, e.target.value as Status)}
          className="h-8 cursor-pointer rounded-[var(--radius-control)] border border-line bg-surface px-2 text-[12px] text-ink-secondary transition-colors duration-150 hover:border-line-strong focus:border-accent focus:outline-none"
        >
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {statusTone[status].label}
            </option>
          ))}
        </select>
      </div>

      {app.link && (
        <a
          href={app.link}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-1 text-[13px] font-medium text-accent transition-colors duration-150 hover:text-accent-hover"
        >
          Lihat lowongan
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      )}
    </article>
  )
}
