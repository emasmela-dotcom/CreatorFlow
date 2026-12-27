'use client'

import { useRouter, usePathname } from 'next/navigation'
import { Home } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

/**
 * Global "Home" button. Visible only while signed in.
 * Goes to the Dashboard, the page shown after sign-in.
 */
export default function HomeButton() {
  const router = useRouter()
  const pathname = usePathname()
  const [signedIn, setSignedIn] = useState(false)

  useEffect(() => {
    const check = () => setSignedIn(!!localStorage.getItem('token'))
    check()
    window.addEventListener('storage', check)
    window.addEventListener('focus', check)
    return () => {
      window.removeEventListener('storage', check)
      window.removeEventListener('focus', check)
    }
  }, [pathname])

  const handleHome = useCallback(() => {
    if (pathname === '/dashboard') {
      window.dispatchEvent(new Event('creatorflow-go-overview'))
      return
    }
    router.push('/dashboard')
  }, [pathname, router])

  if (!signedIn) return null

  return (
    <button
      type="button"
      onClick={handleHome}
      aria-label="Home"
      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-optimist-600 hover:bg-optimist-500 text-white shadow-lg shadow-optimist-950/30 transition-colors"
    >
      <Home className="w-4 h-4" />
      <span className="text-sm font-semibold">Home</span>
    </button>
  )
}
