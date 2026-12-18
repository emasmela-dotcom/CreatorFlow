'use client'

import { useEffect, useState } from 'react'

type Person = { email: string; isOwner: boolean }

type PlanList = {
  role: 'owner' | 'member'
  ownerEmail: string
  people: Person[]
  count: number
  limit: number | null
  note: string
  canAdd: boolean
}

export default function PlanPeople({ token }: { token: string }) {
  const [list, setList] = useState<PlanList | null>(null)
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = async () => {
    const response = await fetch('/api/plan-people', {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await response.json()
    if (!response.ok) {
      setError(data.error || 'Could not load the plan list.')
      return
    }
    setList(data)
    setError('')
  }

  useEffect(() => {
    load().catch(() => setError('Could not load the plan list.'))
  }, [token])

  const addPerson = async () => {
    setSaving(true)
    setError('')
    try {
      const response = await fetch('/api/plan-people', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email }),
      })
      const data = await response.json()
      if (!response.ok) {
        setError(data.error || 'Could not add that account.')
        return
      }
      setList(data)
      setEmail('')
    } catch {
      setError('Could not add that account.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="rounded-2xl border border-gray-700 bg-gray-800 p-5">
      <h3 className="text-lg font-semibold text-white">People on this plan</h3>
      <p className="mt-1 text-sm text-gray-100">{list?.note || 'Loading the plan list.'}</p>
      {list ? (
        <p className="mt-2 text-sm text-gray-100">
          {list.limit === null
            ? `${list.count} people on this plan.`
            : `${list.count} of ${list.limit} people on this plan.`}
        </p>
      ) : null}
      <ul className="mt-3 space-y-1">
        {(list?.people || []).map((person) => (
          <li key={person.email} className="text-sm text-white">
            {person.email}
            {person.isOwner ? ' — pays for this plan' : ' — own sign-in, does not pay separately'}
          </li>
        ))}
      </ul>
      {list?.role === 'member' ? (
        <p className="mt-3 text-sm text-gray-100">
          You are on {list.ownerEmail}&apos;s plan. They add people. You keep your own password.
        </p>
      ) : null}
      {list?.canAdd ? (
        <div className="mt-4 rounded-lg border border-gray-600 bg-gray-900 px-3 py-2">
          <p className="text-sm text-gray-100">
            Type the email of their CreatorFlow account. That account goes on this plan. They keep their own password. They do not pay separately.
          </p>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 block w-full bg-transparent text-sm text-white focus:outline-none"
            aria-label="Email of the CreatorFlow account to add"
          />
          <button
            type="button"
            onClick={addPerson}
            disabled={!email.trim() || saving}
            className="mt-2 inline-flex items-center rounded-lg bg-optimist-600 px-4 py-2 text-sm font-semibold text-white hover:bg-optimist-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? 'Adding…' : 'Add to this plan'}
          </button>
        </div>
      ) : null}
      {error ? <p className="mt-3 text-sm text-red-300">{error}</p> : null}
    </section>
  )
}
