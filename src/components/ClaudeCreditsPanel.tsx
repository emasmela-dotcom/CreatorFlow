'use client'

import React, { useEffect, useState } from 'react'

const API = '/api/claude-credits'

function formatUsd(value: number): string {
  const cents = Math.round(value * 100) / 100
  return `${cents < 0 ? '-' : ''}$${Math.abs(cents).toFixed(2)}`
}

function authHeader(): Record<string, string> {
  return { Authorization: `Bearer ${localStorage.getItem('token') || ''}` }
}

export default function ClaudeCreditsPanel() {
  // null means not the owner (or not loaded), so nothing is shown
  const [balance, setBalance] = useState<number | null>(null)
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const res = await fetch(API, { headers: authHeader(), cache: 'no-store' })
        if (!res.ok) return
        const data = await res.json()
        if (!cancelled && typeof data.balanceUsd === 'number') setBalance(data.balanceUsd)
      } catch {
        // Show nothing if the balance cannot be loaded
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  if (balance === null) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (saving) return

    const amountUsd = Number(amount.trim())
    if (!amount.trim() || !Number.isFinite(amountUsd) || amountUsd <= 0) {
      setError('Enter a dollar amount above 0.')
      return
    }

    setError('')
    setSaving(true)
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify({ amountUsd, note: note.trim() }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Could not add credits.')
        return
      }
      setAmount('')
      setNote('')
      if (typeof data.balanceUsd === 'number') {
        setBalance(data.balanceUsd)
      } else {
        setError('Saved. Reload the page to see the new balance.')
      }
    } catch {
      setError('No answer from the server. Reload and check the balance before adding again.')
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'w-full min-h-[44px] rounded-lg border border-gray-600 bg-gray-900 px-3 py-2 text-base text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-optimist-500'

  return (
    <section className="rounded-lg border border-gray-700 bg-gray-800 p-4" aria-label="Claude credits">
      <p className="text-lg font-semibold text-white">Claude credits left: {formatUsd(balance)}</p>
      <form onSubmit={handleSubmit} noValidate className="mt-3 flex flex-col gap-3 sm:flex-row">
        <div className="sm:w-40">
          <input
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Dollars bought"
            aria-label="Dollar amount bought"
            className={inputClass}
          />
        </div>
        <div className="flex-1">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Short note"
            aria-label="Short note"
            maxLength={200}
            className={inputClass}
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="min-h-[44px] rounded-lg bg-optimist-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-optimist-500 disabled:opacity-60"
        >
          {saving ? 'Adding…' : 'Add credits'}
        </button>
      </form>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-red-300">
          {error}
        </p>
      ) : null}
    </section>
  )
}
