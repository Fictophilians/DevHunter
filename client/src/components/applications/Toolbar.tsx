import type { RefObject } from 'react'
import { LayoutGrid, Search, Table2 } from 'lucide-react'
import { STATUSES, type Status } from '../../lib/api'
import { Chip } from '../ui/Chip'
import { Select } from '../ui/Input'
import { statusTone } from '../../lib/status'

export type SortOrder = 'newest' | 'oldest' | 'company'
export type ViewMode = 'cards' | 'table'

type Props = {
  query: string
  onQuery: (value: string) => void
  searchRef?: RefObject<HTMLInputElement | null>
  filter: Status | 'ALL'
  onFilter: (value: Status | 'ALL') => void
  sort: SortOrder
  onSort: (value: SortOrder) => void
  view: ViewMode
  onView: (value: ViewMode) => void
  counts: Record<Status | 'ALL', number>
}

export function Toolbar({
  query,
  onQuery,
  searchRef,
  filter,
  onFilter,
  sort,
  onSort,
  view,
  onView,
  counts,
}: Props) {
  return (
    <section className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Cari perusahaan atau posisi…"
            aria-label="Cari lamaran"
            className="h-10 w-full rounded-[var(--radius-control)] border border-line-strong bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted transition-ui hover:border-ink-muted focus:border-action focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
          />
          {query === '' && (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-[var(--radius-control)] border border-line bg-sunken px-1.5 py-0.5 font-mono text-[11px] text-ink-muted sm:block"
            >
              /
            </kbd>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={sort}
            onChange={(e) => onSort(e.target.value as SortOrder)}
            aria-label="Urutkan lamaran"
            className="flex-1 sm:flex-none sm:w-44"
          >
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
            <option value="company">Perusahaan A–Z</option>
          </Select>

          <div
            role="group"
            aria-label="Mode tampilan daftar"
            className="hidden h-10 items-center rounded-[var(--radius-control)] border border-line-strong bg-surface p-0.5 md:inline-flex"
          >
            <button
              type="button"
              onClick={() => onView('cards')}
              aria-pressed={view === 'cards'}
              aria-label="Tampilan kartu"
              className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 text-xs font-medium transition-ui ${
                view === 'cards'
                  ? 'bg-action-subtle text-ink'
                  : 'text-ink-secondary hover:bg-sunken hover:text-ink'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              Kartu
            </button>
            <button
              type="button"
              onClick={() => onView('table')}
              aria-pressed={view === 'table'}
              aria-label="Tampilan tabel"
              className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 text-xs font-medium transition-ui ${
                view === 'table'
                  ? 'bg-action-subtle text-ink'
                  : 'text-ink-secondary hover:bg-sunken hover:text-ink'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
              Tabel
            </button>
          </div>
        </div>
      </div>

      <div
        className="-mx-1 flex flex-wrap gap-2 px-1"
        role="group"
        aria-label="Filter berdasarkan status"
      >
        <Chip
          label="Semua"
          count={counts.ALL}
          active={filter === 'ALL'}
          onClick={() => onFilter('ALL')}
        />
        {STATUSES.map((status) => (
          <Chip
            key={status}
            label={statusTone[status].label}
            count={counts[status]}
            active={filter === status}
            onClick={() => onFilter(status)}
          />
        ))}
      </div>
    </section>
  )
}
