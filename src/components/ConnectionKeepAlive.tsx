'use client'

import { useEffect } from 'react'

export default function ConnectionKeepAlive() {
  useEffect(() => {
    const renew = () => {
      const token = localStorage.getItem('token')
      if (!token) return
      fetch('/api/platforms/renew', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {})
    }

    renew()
    const timer = window.setInterval(renew, 30 * 60 * 1000)
    return () => window.clearInterval(timer)
  }, [])

  return null
}
