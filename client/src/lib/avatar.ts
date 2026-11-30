/**
 * Deterministic avatar tint. Same company always gets the same colour, so the
 * grid stays recognisable between sessions. Six tints drawn from the status
 * palette — no new colours invented.
 */
const tints = [
  'bg-applied-surface text-applied',
  'bg-interview-surface text-interview',
  'bg-offer-surface text-offer',
  'bg-rejected-surface text-rejected',
  'bg-accent-subtle text-accent-ink',
  'bg-surface-muted text-ink-secondary',
]

export function avatarTone(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % 1_000_003
  }
  return tints[hash % tints.length] ?? tints[0]!
}
