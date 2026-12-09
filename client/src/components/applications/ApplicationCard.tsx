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
  app: Application
  onStatus: (id: string, status: Status) => void
  onEdit: (app: Application) => void
  onDelete: (app: Application) => void
}

export function ApplicationCard({ app, onStatus, onEdit, onDelete }: Props) {
  return (
    <article className="group relative flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5 transition-colors duration-150 hover:border-line-strong focus-within:border-line-strong">
      <div className="flex items-start gap-3">
        <CompanyAvatar name={app.company} />

        <div className="min-w-0 flex-1 pr-14">
          <h3 className="line-clamp-2 text-[15px] font-semibold leading-[22px] text-ink">
            {app.role}
          </h3>
          <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-ink-muted">
            <span className="min-w-0 truncate">{app.company}</span>
            <span aria-hidden="true" className="shrink-0">
              ·
            </span>
            <time dateTime={app.appliedAt} className="shrink-0 whitespace-nowrap">
              {dateFormatter.format(new Date(app.appliedAt))}
            </time>
          </p>
        </div>

        <div className="absolute right-2 top-2 flex items-center gap-0.5 transition-opacity duration-150 focus-within:opacity-100 sm:pointer-events-none sm:opacity-0 sm:group-hover:pointer-events-auto sm:group-hover:opacity-100 sm:group-focus-within:pointer-events-auto sm:group-focus-within:opacity-100">
          <button
            type="button"
            onClick={() => onEdit(app)}
            aria-label={`Edit ${app.role} di ${app.company}`}
            className="cursor-pointer rounded-[var(--radius-control)] bg-surface/90 p-1.5 text-ink-muted transition-colors duration-150 hover:bg-sunken hover:text-ink-secondary"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(app)}
            aria-label={`Hapus ${app.role} di ${app.company}`}
            className="cursor-pointer rounded-[var(--radius-control)] bg-surface/90 p-1.5 text-ink-muted transition-colors duration-150 hover:bg-rejected-surface hover:text-rejected"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {app.notes && (
        <p className="line-clamp-2 text-[13px] leading-[18px] text-ink-secondary">{app.notes}</p>
      )}

      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        <StatusPillSelect
          id={`status-card-${app.id}`}
          value={app.status}
          label={`Ubah status ${app.role}`}
          onChange={(next) => onStatus(app.id, next)}
        />

        {app.link && (
          <a
            href={app.link}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[13px] font-medium text-ink transition-colors duration-150 hover:text-ink-secondary"
          >
            Lihat lowongan
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  )
}
