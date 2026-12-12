import type { Application } from './api'
import { statusTone } from './status.ts'

const HEADER = ['Perusahaan', 'Posisi', 'Status', 'Tanggal lamar', 'Link', 'Catatan']

function escapeField(value: string): string {
  // Neutralize spreadsheet formula triggers before RFC 4180 quoting.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

/** Local calendar date (yyyy-mm-dd), so the exported day matches the UI. */
function localDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/**
 * RFC 4180 CSV (comma delimiter, CRLF lines, doubled quotes) over whatever
 * rows the page is currently showing — the file the user asked for is the
 * list on screen, filtered and sorted as-is.
 */
export function applicationsToCsv(rows: Application[]): string {
  const lines = rows.map((app) =>
    [
      app.company,
      app.role,
      statusTone[app.status].label,
      localDate(app.appliedAt),
      app.link ?? '',
      app.notes ?? '',
    ]
      .map(escapeField)
      .join(','),
  )
  return [HEADER.join(','), ...lines].join('\r\n') + '\r\n'
}
