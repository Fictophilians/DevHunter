import { ChevronDown } from 'lucide-react'
import { STATUSES, type Status } from '../../lib/api'
import { statusTone } from '../../lib/status'

type Props = {
  id: string
  value: Status
  label: string
  onChange: (next: Status) => void
}

/**
 * Single interactive status pill (`<select>` overlaid cleanly on a tactile
 * status badge) so cards and table rows never duplicate status labels.
 */
export function StatusPillSelect({ id, value, label, onChange }: Props) {
  const tone = statusTone[value]
  return (
    <div
      className={`relative inline-flex items-center rounded-full border ${tone.surface} ${tone.text} ${tone.border}`}
    >
      <span
        className={`pointer-events-none ml-2.5 h-1.5 w-1.5 shrink-0 rounded-full ${tone.dot}`}
        aria-hidden="true"
      />
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as Status)}
        className="h-7 cursor-pointer appearance-none rounded-full bg-transparent pl-1.5 pr-6 text-[12px] font-medium text-current focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {STATUSES.map((status) => (
          <option key={status} value={status} className="bg-surface text-ink">
            {statusTone[status].label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2 h-3 w-3 opacity-70"
        aria-hidden="true"
      />
    </div>
  )
}
