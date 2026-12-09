type Props = {
  index: string
  title: string
  description?: string
  headingId?: string
}

/** Section break with a mono index, so the page reads like a document. */
export function SectionHeader({ index, title, description, headingId }: Props) {
  return (
    <div className="flex items-baseline gap-4 sm:gap-6">
      <span className="mono-label shrink-0 pt-1 text-ink-muted">{index}</span>
      <div className="min-w-0">
        <h2 id={headingId} className="text-2xl font-semibold tracking-[-0.02em] text-ink">
          {title}
        </h2>
        {description && (
          <p className="mt-1.5 max-w-[52ch] text-sm leading-relaxed text-ink-secondary">
            {description}
          </p>
        )}
      </div>
    </div>
  )
}
