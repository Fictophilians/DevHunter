import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './auth'

/**
 * Single owner of the logout flow so every header clears the session and lands
 * on the same route. `loggingOut` disables the trigger while the request runs.
 */
export function useLogout() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await logout()
      navigate('/login', { replace: true })
    } finally {
      setLoggingOut(false)
    }
  }

  return { loggingOut, handleLogout }
}
