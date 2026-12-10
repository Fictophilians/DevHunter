import { ChevronDown } from 'lucide-react'
import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

const base =
  'w-full rounded-[var(--radius-control)] border bg-surface px-3 text-sm text-ink placeholder:text-ink-muted transition-ui focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action disabled:bg-sunken disabled:text-ink-muted'

const state = (invalid?: boolean) =>
  invalid ? 'border-rejected' : 'border-line-strong hover:border-ink-muted'

type InputProps = InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }

export function Input({ invalid, className = '', ...rest }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={`${base} ${state(invalid)} h-10 ${className}`}
      {...rest}
    />
  )
}

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }

export function Textarea({ invalid, className = '', ...rest }: TextareaProps) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={`${base} ${state(invalid)} py-2 ${className}`}
      {...rest}
    />
  )
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }

export function Select({ invalid, className = '', ...rest }: SelectProps) {
  return (
    <div className={`relative ${className}`}>
      <select
        aria-invalid={invalid || undefined}
        className={`${base} ${state(invalid)} h-10 cursor-pointer appearance-none pr-9`}
        {...rest}
      />
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
        aria-hidden="true"
      />
    </div>
  )
}
