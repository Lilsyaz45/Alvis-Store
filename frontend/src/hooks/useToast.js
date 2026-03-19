import { useEffect, useState } from 'react'

export function useToast({ ttlMs = 3200 } = {}) {
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), ttlMs)
    return () => clearTimeout(t)
  }, [toast, ttlMs])

  return { toast, setToast }
}

