import { useId, type ReactNode } from 'react'

type Props = {
  label: string
  required?: boolean
  error?: string
  hint?: string
  children: (ids: { id: string; describedBy?: string }) => ReactNode
}

/**
 * Label + control + message. Uses a render prop so the caller keeps full
 * control of the input while the ids and aria wiring stay in one place.
 */
export function Field({ label, required, error, hint, children }: Props) {
  const id = useId()
  const messageId = `${id}-message`
  const message = error ?? hint

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[13px] font-medium text-ink-secondary">
        {label}
        {required && (
          <span className="ml-0.5 text-rejected" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children({ id, describedBy: message ? messageId : undefined })}
      {message && (
        <p
          id={messageId}
          role={error ? 'alert' : undefined}
          className={`text-xs ${error ? 'text-rejected' : 'text-ink-muted'}`}
        >
          {message}
        </p>
      )}
    </div>
  )
}
