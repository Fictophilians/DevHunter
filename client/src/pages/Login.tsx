import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ApiError } from '../lib/api'
import { Logo } from '../components/ui/Logo'
import { Button } from '../components/ui/Button'
import { Field } from '../components/ui/Field'
import { Input } from '../components/ui/Input'
import { useAuth } from '../lib/auth'

export function Login() {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const rawFrom = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname
  const from = rawFrom && rawFrom !== '/login' ? rawFrom : '/app'

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!loading && user) {
    return <Navigate to={from} replace />
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()

    const trimmedUser = username.trim()
    const next: { username?: string; password?: string } = {}
    if (!trimmedUser) next.username = 'Username wajib diisi.'
    if (!password) next.password = 'Password wajib diisi.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setBusy(true)
    setFormError('')
    try {
      await login(trimmedUser, password)
      navigate(from, { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.status === 429 && err.retryAfterSeconds) {
        const mins = Math.ceil(err.retryAfterSeconds / 60)
        const waitLabel = err.retryAfterSeconds >= 60 ? `${mins} menit` : `${err.retryAfterSeconds} detik`
        setFormError(`Terlalu banyak percobaan login. Coba lagi dalam ${waitLabel}.`)
      } else {
        setFormError(err instanceof Error ? err.message : 'Gagal masuk.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center px-4 sm:px-6">
          <Link to="/" aria-label="DevHunter — beranda">
            <Logo />
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-[400px] rounded-[var(--radius-panel)] border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-ink">Masuk ke DevHunter</h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Masuk untuk melihat dan mengelola daftar lamaranmu.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            <Field label="Username" required error={errors.username}>
              {({ id, describedBy }) => (
                <Input
                  id={id}
                  required
                  aria-required="true"
                  aria-describedby={describedBy}
                  invalid={Boolean(errors.username)}
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value)
                    if (errors.username) setErrors((prev) => ({ ...prev, username: undefined }))
                  }}
                  autoComplete="username"
                />
              )}
            </Field>

            <Field label="Password" required error={errors.password}>
              {({ id, describedBy }) => (
                <Input
                  id={id}
                  type="password"
                  required
                  aria-required="true"
                  aria-describedby={describedBy}
                  invalid={Boolean(errors.password)}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }))
                  }}
                  autoComplete="current-password"
                />
              )}
            </Field>

            {formError && (
              <p
                role="alert"
                className="rounded-[var(--radius-control)] bg-rejected-surface px-3 py-2 text-[13px] text-rejected"
              >
                {formError}
              </p>
            )}

            <Button type="submit" disabled={busy} className="w-full">
              {busy ? 'Memeriksa…' : 'Masuk'}
            </Button>
          </form>
        </div>
      </main>
    </div>
  )
}
