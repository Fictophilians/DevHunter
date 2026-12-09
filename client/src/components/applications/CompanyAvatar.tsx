type Props = {
  name: string
  size?: 'sm' | 'md'
  className?: string
}

const sizes = {
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-9 w-9 text-xs',
} as const

/**
 * Company initial in a neutral tile. Deliberately one colour: status hues are
 * the only colour in the product, so an avatar must never imply a status.
 */
export function CompanyAvatar({ name, size = 'md', className = '' }: Props) {
  return (
    <span
      aria-hidden="true"
      className={`mono-label flex shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-line bg-sunken text-ink-secondary ${sizes[size]} ${className}`}
    >
      {name.trim().charAt(0)}
    </span>
  )
}
