export type Status = 'APPLIED' | 'INTERVIEW' | 'OFFER' | 'REJECTED'

export const STATUSES: Status[] = ['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED']

export type Application = {
  id: string
  company: string
  role: string
  status: Status
  link: string | null
  notes: string | null
  appliedAt: string
  createdAt: string
  updatedAt: string
}

export type NewApplication = {
  company: string
  role: string
  status?: Status
  link?: string | null
  notes?: string | null
  appliedAt?: string
}

export type UpdateApplication = Partial<NewApplication>

/**
 * Empty in dev (Vite proxies /api to :4000). Set VITE_API_URL on the static
 * host so the bundle talks to the deployed API instead.
 */
const base = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

const json = { 'Content-Type': 'application/json' }

/** Sent on every request when VITE_API_KEY is configured. */
const apiKey = import.meta.env.VITE_API_KEY ?? ''
const auth: Record<string, string> = apiKey ? { 'x-api-key': apiKey } : {}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.text()
    let message = `HTTP ${res.status}`
    try {
      const parsed = JSON.parse(body)
      if (typeof parsed?.error === 'string') message = parsed.error
    } catch {
      // non-JSON body, keep the status-based message
    }
    throw new Error(message)
  }
  return res.status === 204 ? (undefined as T) : res.json()
}

export const api = {
  list: () => fetch(`${base}/api/applications`, { headers: auth }).then(handle<Application[]>),
  create: (body: NewApplication) =>
    fetch(`${base}/api/applications`, {
      method: 'POST',
      headers: { ...json, ...auth },
      body: JSON.stringify(body),
    }).then(handle<Application>),
  update: (id: string, body: UpdateApplication) =>
    fetch(`${base}/api/applications/${id}`, {
      method: 'PATCH',
      headers: { ...json, ...auth },
      body: JSON.stringify(body),
    }).then(handle<Application>),
  remove: (id: string) =>
    fetch(`${base}/api/applications/${id}`, { method: 'DELETE', headers: auth }).then(handle<void>),
}
