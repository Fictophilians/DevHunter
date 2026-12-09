type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'destructive'
type Size = 'default' | 'small'

const base =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-control)] font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50'

const variants: Record<Variant, string> = {
  primary: 'bg-action text-action-ink hover:bg-action-hover',
  secondary: 'border border-line-strong bg-surface text-ink hover:border-ink-muted hover:bg-sunken',
  ghost: 'text-ink-secondary hover:bg-sunken hover:text-ink',
  danger: 'text-ink-muted hover:bg-rejected-surface hover:text-rejected',
  destructive: 'bg-rejected text-white hover:bg-rejected/90',
}

const sizes: Record<Size, string> = {
  default: 'h-10 px-4 text-sm',
  small: 'h-8 px-3 text-[13px]',
}

/** Button styling for elements that must be an `<a>` or `<Link>`. */
export function buttonClass(variant: Variant = 'primary', size: Size = 'default', className = '') {
  return `${base} ${variants[variant]} ${sizes[size]} ${className}`
}
