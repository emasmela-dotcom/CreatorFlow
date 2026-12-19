import { NextRequest, NextResponse } from 'next/server'
import { verifyAuth } from '@/lib/auth'
import { keepConnectedPlatformsAlive } from '@/lib/platformPosting'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const user = await verifyAuth(request)
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const result = await keepConnectedPlatformsAlive(user.userId)
    return NextResponse.json({ success: true, renewed: result.talked, failed: result.failed })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Could not renew connections'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
