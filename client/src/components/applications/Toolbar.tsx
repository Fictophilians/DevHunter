import { Search } from 'lucide-react'
import { STATUSES, type Status } from '../../lib/api'
import { Chip } from '../ui/Chip'
import { Select } from '../ui/Input'
import { statusTone } from '../../lib/status'

export type SortOrder = 'newest' | 'oldest' | 'company'

type Props = {
  query: string
  onQuery: (value: string) => void
  filter: Status | 'ALL'
  onFilter: (value: Status | 'ALL') => void
  sort: SortOrder
  onSort: (value: SortOrder) => void
  counts: Record<Status | 'ALL', number>
}

export function Toolbar({ query, onQuery, filter, onFilter, sort, onSort, counts }: Props) {
  return (
    <section className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Cari perusahaan atau posisi…"
            aria-label="Cari lamaran"
            className="h-10 w-full rounded-[var(--radius-control)] border border-line-strong bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted transition-colors duration-150 hover:border-ink-muted focus:border-accent focus:outline-none"
          />
        </div>

        <Select
          value={sort}
          onChange={(e) => onSort(e.target.value as SortOrder)}
          aria-label="Urutkan lamaran"
          className="sm:w-48"
        >
          <option value="newest">Terbaru</option>
          <option value="oldest">Terlama</option>
          <option value="company">Perusahaan A–Z</option>
        </Select>
      </div>

      <div
        className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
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
