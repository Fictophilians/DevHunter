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
 * Single interactive status pill: renders the active status visually so the pill
 * tightly hugs its label with consistent uppercase monospace, while overlaying a
 * native `<select>` for accessible keyboard and platform picker behaviour.
 */
export function StatusPillSelect({ id, value, label, onChange }: Props) {
  const tone = statusTone[value]
  return (
    <div
      className={`mono-label relative inline-flex h-10 items-center rounded-[var(--radius-control)] border pl-2.5 pr-2 transition-ui has-[select:focus-visible]:outline-2 has-[select:focus-visible]:outline-offset-2 has-[select:focus-visible]:outline-action sm:h-8 ${tone.surface} ${tone.text} ${tone.border}`}
    >
      {/* Decorative copy of the select's value; the native control conveys it. */}
      <span
        key={value}
        aria-hidden="true"
        className="animate-status pointer-events-none inline-flex items-center gap-1.5"
      >
        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${tone.dot}`} aria-hidden="true" />
        <span>{tone.label}</span>
      </span>
      <ChevronDown
        className="pointer-events-none ml-1.5 h-3 w-3 shrink-0 opacity-70"
        aria-hidden="true"
      />
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as Status)}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0 focus:outline-none"
      >
        {STATUSES.map((status) => (
          <option key={status} value={status} className="bg-surface text-ink">
            {statusTone[status].label}
          </option>
        ))}
      </select>
    </div>
  )
}
