'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import UtilityTools from '@/components/UtilityTools'

export default function UtilityToolsPage() {
  const router = useRouter()
  const [signedIn, setSignedIn] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.replace('/signin')
      return
    }
    setSignedIn(true)
  }, [router])

  if (!signedIn) return null

  return (
    <div className="min-h-screen bg-gray-900 px-4 py-8 text-white">
      <div className="mx-auto max-w-6xl">
        <UtilityTools theme="dark" />
      </div>
    </div>
  )
}
