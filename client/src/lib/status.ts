import type { Status } from '../api'

/**
 * Status presentation. Colour is never the only signal — every pill also
 * renders the label text, and chips carry a dot for shape recognition.
 * Contrast pairs are documented in design.md §4.3.
 */
export const statusTone: Record<
  Status,
  { label: string; text: string; surface: string; dot: string; border: string }
> = {
  APPLIED: {
    label: 'Applied',
    text: 'text-applied',
    surface: 'bg-applied-surface',
    dot: 'bg-applied-dot',
    border: 'border-applied/25',
  },
  INTERVIEW: {
    label: 'Interview',
    text: 'text-interview',
    surface: 'bg-interview-surface',
    dot: 'bg-interview-dot',
    border: 'border-interview/25',
  },
  OFFER: {
    label: 'Offer',
    text: 'text-offer',
    surface: 'bg-offer-surface',
    dot: 'bg-offer-dot',
    border: 'border-offer/25',
  },
  REJECTED: {
    label: 'Rejected',
    text: 'text-rejected',
    surface: 'bg-rejected-surface',
    dot: 'bg-rejected-dot',
    border: 'border-rejected/25',
  },
}
