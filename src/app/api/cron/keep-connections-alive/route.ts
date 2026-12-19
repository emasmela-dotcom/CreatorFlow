import { NextRequest, NextResponse } from 'next/server'
import { keepConnectedPlatformsAlive } from '@/lib/platformPosting'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const result = await keepConnectedPlatformsAlive()
    return NextResponse.json({
      success: true,
      ...result,
      timestamp: new Date().toISOString()
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Could not keep connections alive'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
