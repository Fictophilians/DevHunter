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
 * Empty in dev (Vite proxies /api to :4000) and on same-origin deploys (Vercel).
 * Separate-origin hosts must share the same site (SameSite=Lax session cookie).
 */
const base = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

export class ApiError extends Error {
  readonly status: number
  readonly retryAfterSeconds?: number

  constructor(message: string, status: number, retryAfterSeconds?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.retryAfterSeconds = retryAfterSeconds
  }
}

let onUnauthorized: (() => void) | null = null

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler
}

async function handle<T>(res: Response, notifyUnauthorized: boolean): Promise<T> {
  if (!res.ok) {
    if (res.status === 401 && notifyUnauthorized) {
      onUnauthorized?.()
    }
    const body = await res.text()
    let message = `HTTP ${res.status}`
    try {
      const parsed = JSON.parse(body)
      if (typeof parsed?.error === 'string') {
        message = parsed.error
      } else if (res.status === 400 && parsed?.error) {
        message = 'Data yang dikirim tidak valid.'
      }
    } catch {
      // non-JSON body, keep the status-based message
    }
    const rawRetry = res.headers.get('retry-after')
    const parsedRetry = rawRetry ? Number.parseInt(rawRetry, 10) : Number.NaN
    const retryAfterSeconds =
      Number.isFinite(parsedRetry) && parsedRetry > 0 ? parsedRetry : undefined
    throw new ApiError(message, res.status, retryAfterSeconds)
  }
  return res.status === 204 ? (undefined as T) : res.json()
}

function request<T>(path: string, init?: RequestInit, notifyUnauthorized = true): Promise<T> {
  return fetch(`${base}${path}`, {
    ...init,
    credentials: 'include',
    headers: init?.body ? { 'Content-Type': 'application/json', ...init.headers } : init?.headers,
  }).then((res) => handle<T>(res, notifyUnauthorized))
}

export const api = {
  me: () => request<{ user: User }>('/api/auth/me', undefined, false),
  login: (username: string, password: string) =>
    request<{ user: User }>(
      '/api/auth/login',
      { method: 'POST', body: JSON.stringify({ username, password }) },
      false,
    ),
  register: (username: string, password: string) =>
    request<{ user: User }>(
      '/api/auth/register',
      { method: 'POST', body: JSON.stringify({ username, password }) },
      false,
    ),
  logout: () => request<void>('/api/auth/logout', { method: 'POST' }, false),
  list: () => request<Application[]>('/api/applications'),
  create: (body: NewApplication) =>
    request<Application>('/api/applications', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: UpdateApplication) =>
    request<Application>(`/api/applications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  remove: (id: string) => request<void>(`/api/applications/${id}`, { method: 'DELETE' }),
}
