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
  link?: string
  notes?: string
}

const json = { 'Content-Type': 'application/json' }

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`)
  return res.status === 204 ? (undefined as T) : res.json()
}

export const api = {
  list: () => fetch('/api/applications').then(handle<Application[]>),
  create: (body: NewApplication) =>
    fetch('/api/applications', { method: 'POST', headers: json, body: JSON.stringify(body) }).then(
      handle<Application>,
    ),
  update: (id: string, body: Partial<NewApplication>) =>
    fetch(`/api/applications/${id}`, { method: 'PATCH', headers: json, body: JSON.stringify(body) }).then(
      handle<Application>,
    ),
  remove: (id: string) =>
    fetch(`/api/applications/${id}`, { method: 'DELETE' }).then(handle<void>),
}
