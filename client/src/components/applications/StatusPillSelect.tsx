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
 * Single interactive status pill: a `<select>` overlaid on the status tone so
 * cards and table rows never duplicate the status label.
 */
export function StatusPillSelect({ id, value, label, onChange }: Props) {
  const tone = statusTone[value]
  return (
    <div
      className={`mono-label relative inline-flex h-7 items-center rounded-[var(--radius-control)] border transition-ui ${tone.surface} ${tone.text} ${tone.border}`}
    >
      <span
        key={value}
        className={`animate-status pointer-events-none ml-2 h-1.5 w-1.5 shrink-0 rounded-full ${tone.dot}`}
        aria-hidden="true"
      />
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as Status)}
        className="h-7 cursor-pointer appearance-none bg-transparent pl-1.5 pr-6 text-transparent focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
      >
        {STATUSES.map((status) => (
          <option key={status} value={status} className="bg-surface text-ink">
            {statusTone[status].label}
          </option>
        ))}
      </select>
      <span
        key={`label-${value}`}
        aria-hidden="true"
        className="animate-status pointer-events-none absolute left-[14px] top-1/2 -translate-y-1/2"
      >
        {tone.label}
      </span>
      <ChevronDown
        className="pointer-events-none absolute right-1.5 h-3 w-3 opacity-70"
        aria-hidden="true"
      />
    </div>
  )
}
