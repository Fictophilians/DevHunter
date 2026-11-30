import { Building2, ExternalLink, Trash2 } from 'lucide-react'
import { STATUSES, type Application, type Status } from '../api'

const badge: Record<Status, string> = {
  APPLIED: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
  INTERVIEW: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  OFFER: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  REJECTED: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
}

type Props = {
  app: Application
  onStatus: (id: string, status: Status) => void
  onDelete: (id: string) => void
}

export function ApplicationCard({ app, onStatus, onDelete }: Props) {
  return (
    <article className="group rounded-2xl bg-slate-900/60 border border-slate-800/70 p-5 flex flex-col gap-3 hover:border-slate-700 transition">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-slate-100 truncate">{app.role}</h3>
          <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
            <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{app.company}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => onDelete(app.id)}
          aria-label={`Hapus ${app.role} di ${app.company}`}
          className="shrink-0 text-slate-500 hover:text-rose-400 transition focus-visible:text-rose-400 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {app.notes && <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{app.notes}</p>}

      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        <select
          value={app.status}
          onChange={(e) => onStatus(app.id, e.target.value as Status)}
          aria-label={`Status lamaran ${app.role} di ${app.company}`}
          className={`text-xs font-medium rounded-full border px-2.5 py-1 bg-slate-950 outline-none cursor-pointer focus-visible:ring-2 focus-visible:ring-indigo-500 ${badge[app.status]}`}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s} className="bg-slate-900 text-slate-200">
              {s}
            </option>
          ))}
        </select>

        <span className="text-[11px] text-slate-500">
          {new Date(app.appliedAt).toLocaleDateString()}
        </span>
      </div>

      {app.link && (
        <a
          href={app.link}
          target="_blank"
          rel="noreferrer noopener"
          className="text-xs text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1"
        >
          Lihat lowongan <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      )}
    </article>
  )
}
