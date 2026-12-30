import { NextRequest, NextResponse } from 'next/server'
import { verifyAuth } from '@/lib/auth'
import { hasEndlessTrial } from '@/lib/endlessTrial'
import { getClaudeBalanceUsd, recordClaudePurchase } from '@/lib/claudeCredits'

export const dynamic = 'force-dynamic'

async function isOwner(request: NextRequest): Promise<boolean> {
  const user = await verifyAuth(request)
  return hasEndlessTrial(user?.email)
}

export async function GET(request: NextRequest) {
  if (!(await isOwner(request))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    return NextResponse.json({ balanceUsd: await getClaudeBalanceUsd() })
  } catch (error) {
    console.error('Error reading Claude credits:', error)
    return NextResponse.json({ error: 'Could not read the balance.' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  if (!(await isOwner(request))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  let amountUsd: unknown
  let note = ''
  try {
    const body = await request.json()
    amountUsd = body?.amountUsd
    note = String(body?.note || '').trim()
  } catch {
    return NextResponse.json({ error: 'Could not read the request.' }, { status: 400 })
  }

  if (typeof amountUsd !== 'number' || !Number.isFinite(amountUsd) || amountUsd <= 0) {
    return NextResponse.json({ error: 'amountUsd must be a number above 0.' }, { status: 400 })
  }

  try {
    await recordClaudePurchase(amountUsd, note)
  } catch (error) {
    console.error('Error recording Claude purchase:', error)
    return NextResponse.json({ error: 'Could not save the purchase.' }, { status: 500 })
  }

  try {
    return NextResponse.json({ success: true, balanceUsd: await getClaudeBalanceUsd() })
  } catch {
    // The purchase is saved, so do not report a failure that invites a second POST
    return NextResponse.json({ success: true })
  }
}
