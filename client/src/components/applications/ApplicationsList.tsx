import { Plus } from 'lucide-react'
import type { Application, Status } from '../../lib/api'
import { Button } from '../ui/Button'
import { LogoMark } from '../ui/Logo'
import { ApplicationCard } from './ApplicationCard'
import { ApplicationTable } from './ApplicationTable'
import type { ViewMode } from './Toolbar'

type ListProps = {
  apps: Application[]
  view: ViewMode
  enteringIds: Set<string>
  leavingIds: Set<string>
  onEnterEnd: (id: string) => void
  onLeaveEnd: (id: string) => void
  onStatus: (id: string, status: Status) => void
  onEdit: (app: Application) => void
  onDelete: (app: Application) => void
}

type CardGridProps = Omit<ListProps, 'view'> & { className?: string }

/** The same grid serves the card view and the table view's mobile fallback. */
function CardGrid({
  apps,
  enteringIds,
  leavingIds,
  onEnterEnd,
  onLeaveEnd,
  onStatus,
  onEdit,
  onDelete,
  className = '',
}: CardGridProps) {
  return (
    <div className={`grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3 ${className}`}>
      {apps.map((app) => (
        <ApplicationCard
          key={app.id}
          app={app}
          entering={enteringIds.has(app.id)}
          leaving={leavingIds.has(app.id)}
          onEnterEnd={onEnterEnd}
          onLeaveEnd={onLeaveEnd}
          onStatus={onStatus}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}

/**
 * The result area: a table on wide screens in table view, a card grid
 * everywhere else. Motion props are passed through untouched so the page keeps
 * owning the entering/leaving sets.
 */
export function ApplicationsList({
  apps,
  view,
  enteringIds,
  leavingIds,
  onEnterEnd,
  onLeaveEnd,
  onStatus,
  onEdit,
  onDelete,
}: ListProps) {
  const shared = {
    apps,
    enteringIds,
    leavingIds,
    onEnterEnd,
    onLeaveEnd,
    onStatus,
    onEdit,
    onDelete,
  }

  if (view === 'table') {
    return (
      <>
        <div className="hidden md:block">
          <ApplicationTable
            apps={apps}
            enteringIds={enteringIds}
            leavingIds={leavingIds}
            onRowEnterEnd={onEnterEnd}
            onRowLeaveEnd={onLeaveEnd}
            onStatus={onStatus}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
        <CardGrid {...shared} className="md:hidden" />
      </>
    )
  }

  return <CardGrid {...shared} />
}

type EmptyProps = {
  /** No records at all, rather than no matches for the current filter. */
  empty: boolean
  onAdd: () => void
  onReset: () => void
}

/** One panel, two causes: nothing recorded yet, or nothing matches the filter. */
export function ApplicationsEmpty({ empty, onAdd, onReset }: EmptyProps) {
  return (
    <div className="rounded-[var(--radius-panel)] border border-dashed border-line-strong bg-surface px-6 py-14 text-center">
      <LogoMark size={40} accent={false} className="mx-auto text-line-strong" />
      <h2 className="mt-4 text-base font-semibold text-ink">
        {empty ? 'Belum ada lamaran' : 'Tidak ada yang cocok'}
      </h2>
      <p className="mx-auto mt-1 max-w-[44ch] text-sm leading-relaxed text-ink-secondary">
        {empty
          ? 'Lamaran pertama cukup butuh nama perusahaan dan posisi. Sisanya bisa menyusul.'
          : 'Coba kata kunci lain, atau lepas filter status yang sedang aktif.'}
      </p>
      {empty ? (
        <Button type="button" onClick={onAdd} className="mt-5">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah lamaran pertama
        </Button>
      ) : (
        <Button type="button" variant="secondary" size="small" onClick={onReset} className="mt-5">
          Reset filter
        </Button>
      )}
    </div>
  )
}
