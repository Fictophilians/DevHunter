import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ApiError } from '../lib/api'
import { AuthShell } from '../components/auth/AuthShell'
import { Button } from '../components/ui/Button'
import { Field } from '../components/ui/Field'
import { Input } from '../components/ui/Input'
import { STATUSES } from '../lib/api'
import { statusTone } from '../lib/status'
import { useAuth } from '../lib/auth'

type Mode = 'login' | 'register'
type FormErrors = { username?: string; password?: string; confirm?: string }

const USERNAME_RE = /^[a-zA-Z0-9._-]+$/

const tabClass = (active: boolean) =>
  `-mb-px inline-flex min-h-10 items-center border-b-2 pb-2.5 text-sm font-medium transition-ui ${
    active
      ? 'border-ink text-ink'
      : 'border-transparent text-ink-muted hover:border-line-strong hover:text-ink'
  }`

export function Login({ mode = 'login' }: { mode?: Mode }) {
  const { user, loading, login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const fromState = (location.state as {
    from?: { pathname?: string; search?: string; hash?: string }
  } | null)?.from
  const from =
    fromState?.pathname && fromState.pathname !== '/login' && fromState.pathname !== '/register'
      ? `${fromState.pathname}${fromState.search ?? ''}${fromState.hash ?? ''}`
      : '/app'

  const isRegister = mode === 'register'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!loading && user) {
    return <Navigate to={from} replace />
  }

  function clearError(field: keyof FormErrors) {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (busy) return

    const trimmedUser = username.trim()
    const next: FormErrors = {}
    if (!trimmedUser) {
      next.username = 'Username wajib diisi.'
    } else if (isRegister) {
      if (trimmedUser.length < 3 || trimmedUser.length > 32) {
        next.username = 'Username 3–32 karakter.'
      } else if (!USERNAME_RE.test(trimmedUser)) {
        next.username = 'Hanya huruf, angka, titik, _, atau -.'
      }
    }

    if (!password) {
      next.password = 'Password wajib diisi.'
    } else if (isRegister && password.length < 6) {
      next.password = 'Password minimal 6 karakter.'
    }

    if (isRegister && confirm !== password) {
      next.confirm = 'Konfirmasi password tidak cocok.'
    }

    setErrors(next)
    if (Object.keys(next).length > 0) {
      // After the error render lands, move focus to the first invalid field
      // instead of leaving keyboard and screen-reader users at the submit.
      const form = event.currentTarget
      window.requestAnimationFrame(() => {
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      })
      return
    }

    setBusy(true)
    setFormError('')
    try {
      if (isRegister) {
        await register(trimmedUser, password)
      } else {
        await login(trimmedUser, password)
      }
      navigate(from, { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.status === 429 && err.retryAfterSeconds) {
        const mins = Math.ceil(err.retryAfterSeconds / 60)
        const waitLabel =
          err.retryAfterSeconds >= 60 ? `${mins} menit` : `${err.retryAfterSeconds} detik`
        setFormError(`Terlalu banyak percobaan. Coba lagi dalam ${waitLabel}.`)
      } else {
        setFormError(err instanceof Error ? err.message : 'Gagal memproses permintaan.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell mode={isRegister ? 'register' : 'login'}>
      <nav aria-label="Pilih masuk atau daftar" className="flex gap-6 border-b border-line">
        <Link to="/login" aria-current={!isRegister ? 'page' : undefined} className={tabClass(!isRegister)}>
          Masuk
        </Link>
        <Link
          to="/register"
          aria-current={isRegister ? 'page' : undefined}
          className={tabClass(isRegister)}
        >
          Daftar
        </Link>
      </nav>

      <div className="mt-8">
        <p className="mono-label text-ink-muted">{isRegister ? 'Akun baru' : 'Selamat datang'}</p>
        <h1 className="mt-2 text-[26px] font-semibold leading-[1.2] tracking-[-0.02em] text-ink">
          {isRegister ? 'Buat akun DevHunter' : 'Masuk ke DevHunter'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          {isRegister
            ? 'Cukup username dan password. Tanpa verifikasi email.'
            : 'Lanjutkan mencatat lamaran yang sedang berjalan.'}
        </p>
      </div>

      <form onSubmit={submit} className="mt-7 space-y-5" noValidate>
            <Field
              label="Username"
              required
              hint={isRegister ? '3–32 karakter: huruf, angka, titik, _, atau -' : undefined}
              error={errors.username}
            >
              {({ id, describedBy }) => (
                <Input
                  id={id}
                  required
                  aria-required="true"
                  aria-describedby={describedBy}
                  invalid={Boolean(errors.username)}
                  value={username}
                  maxLength={isRegister ? 32 : 64}
                  onChange={(e) => {
                    setUsername(e.target.value)
                    clearError('username')
                  }}
                  autoComplete="username"
                />
              )}
            </Field>

            <Field
              label="Password"
              required
              hint={isRegister ? 'Minimal 6 karakter' : undefined}
              error={errors.password}
            >
              {({ id, describedBy }) => (
                <div className="relative">
                  <Input
                    id={id}
                    type={showPassword ? 'text' : 'password'}
                    required
                    aria-required="true"
                    aria-describedby={describedBy}
                    invalid={Boolean(errors.password)}
                    value={password}
                    maxLength={200}
                    className="pr-10"
                    onChange={(e) => {
                      setPassword(e.target.value)
                      clearError('password')
                    }}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    className="absolute right-0 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[var(--radius-control)] text-ink-muted transition-ui hover:text-ink-secondary"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              )}
            </Field>

            {isRegister && (
              <Field label="Konfirmasi password" required error={errors.confirm}>
                {({ id, describedBy }) => (
                  <Input
                    id={id}
                    type={showPassword ? 'text' : 'password'}
                    required
                    aria-required="true"
                    aria-describedby={describedBy}
                    invalid={Boolean(errors.confirm)}
                    value={confirm}
                    maxLength={200}
                    onChange={(e) => {
                      setConfirm(e.target.value)
                      clearError('confirm')
                    }}
                    autoComplete="new-password"
                  />
                )}
              </Field>
            )}

            {formError && (
              <p
                role="alert"
                className="rounded-[var(--radius-control)] bg-rejected-surface px-3 py-2 text-[13px] text-rejected"
              >
                {formError}
              </p>
            )}

            <Button type="submit" disabled={busy} className="w-full">
              {busy ? 'Memproses…' : isRegister ? 'Daftar & Masuk' : 'Masuk'}
            </Button>
          </form>

          <p className="mono-label mt-6 text-ink-muted">
            {isRegister ? 'Gratis · data terpisah per akun' : 'Sesi berakhir saat kamu keluar'}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4 lg:hidden">
            {STATUSES.map((status) => (
              <span
                key={status}
                className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${statusTone[status].dot}`}
                  aria-hidden="true"
                />
                {statusTone[status].label}
              </span>
            ))}
          </div>
    </AuthShell>
  )
}
