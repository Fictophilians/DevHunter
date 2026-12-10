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
  entering?: boolean
  leaving?: boolean
  onEnterEnd?: (id: string) => void
  onLeaveEnd?: (id: string) => void
  onStatus: (id: string, status: Status) => void
  onEdit: (app: Application) => void
  onDelete: (app: Application) => void
}

export function ApplicationCard({
  app,
  entering = false,
  leaving = false,
  onEnterEnd,
  onLeaveEnd,
  onStatus,
  onEdit,
  onDelete,
}: Props) {
  const motionClass = leaving
    ? 'animate-leave-card'
    : entering
      ? 'animate-enter'
      : ''

  return (
    <article
      data-state={leaving ? 'leaving' : undefined}
      onAnimationEnd={(e) => {
        if (e.target !== e.currentTarget) return
        if (leaving && e.animationName === 'card-leave') onLeaveEnd?.(app.id)
        if (entering && e.animationName === 'card-enter') onEnterEnd?.(app.id)
      }}
      className={`relative flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5 transition-ui hover:border-line-strong focus-within:border-line-strong ${motionClass}`}
    >
      <div className="flex items-start gap-3">
        <CompanyAvatar name={app.company} />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 min-w-0 text-[15px] font-semibold leading-[22px] text-ink">
              {app.role}
            </h3>
            <div className="-mr-2 -mt-2 -mb-1 flex shrink-0 items-center">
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
          </div>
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
            className="group inline-flex min-h-10 shrink-0 items-center gap-1 whitespace-nowrap text-[13px] font-medium text-ink transition-ui hover:text-ink-secondary"
          >
            Lihat lowongan
            <ExternalLink
              className="h-3 w-3 transition-ui group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>
        )}
      </div>
    </article>
  )
}
