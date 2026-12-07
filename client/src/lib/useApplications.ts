import { useEffect, useState } from 'react'
import { api, type Application } from './api'

export function useApplications(fallbackError = 'Gagal memuat daftar lamaran') {
  const [apps, setApps] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loadFailed, setLoadFailed] = useState(false)
  const [loadKey, setLoadKey] = useState(0)

  useEffect(() => {
    let active = true
    api
      .list()
      .then((data) => {
        if (active) setApps(data)
      })
      .catch((e: unknown) => {
        if (!active) return
        setLoadFailed(true)
        setError(e instanceof Error ? e.message : fallbackError)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [loadKey, fallbackError])

  function retryLoad() {
    setLoading(true)
    setError('')
    setLoadFailed(false)
    setLoadKey((k) => k + 1)
  }

  return { apps, setApps, loading, error, setError, loadFailed, retryLoad }
}
