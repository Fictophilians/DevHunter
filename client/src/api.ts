export type Status = 'APPLIED' | 'INTERVIEW' | 'OFFER' | 'REJECTED'

export const STATUSES: Status[] = ['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED']

export type User = {
  id: string
  username: string
}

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
  me: () => fetch(`${base}/api/auth/me`, { credentials: 'include' }).then(handle<{ user: User }>),
  login: (username: string, password: string) =>
    fetch(`${base}/api/auth/login`, {
      method: 'POST',
      credentials: 'include',
      headers: json,
      body: JSON.stringify({ username, password }),
    }).then(handle<{ user: User }>),
  logout: () =>
    fetch(`${base}/api/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    }).then(handle<void>),
  list: () => fetch(`${base}/api/applications`, { credentials: 'include' }).then(handle<Application[]>),
  create: (body: NewApplication) =>
    fetch(`${base}/api/applications`, {
      method: 'POST',
      credentials: 'include',
      headers: json,
      body: JSON.stringify(body),
    }).then(handle<Application>),
  update: (id: string, body: UpdateApplication) =>
    fetch(`${base}/api/applications/${id}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: json,
      body: JSON.stringify(body),
    }).then(handle<Application>),
  remove: (id: string) =>
    fetch(`${base}/api/applications/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    }).then(handle<void>),
}
