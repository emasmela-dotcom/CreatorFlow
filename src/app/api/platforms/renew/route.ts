import { NextRequest, NextResponse } from 'next/server'
import { verifyAuth } from '@/lib/auth'
import { db } from '@/lib/db'
import { refreshPlatformToken } from '@/lib/platformPosting'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const user = await verifyAuth(request)
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const due = await db.execute({
      sql: `
        SELECT platform
        FROM platform_connections
        WHERE user_id = ?
          AND is_active = TRUE
          AND refresh_token IS NOT NULL
          AND refresh_token <> ''
          AND (
            token_expires_at IS NULL
            OR token_expires_at < NOW() + INTERVAL '2 hours'
            OR platform = 'bluesky'
          )
      `,
      args: [user.userId]
    })

    let renewed = 0
    let failed = 0
    for (const row of due.rows as Array<{ platform?: string }>) {
      if (!row.platform) continue
      const ok = await refreshPlatformToken(user.userId, row.platform)
      if (ok) renewed += 1
      else failed += 1
    }

    return NextResponse.json({ success: true, renewed, failed })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Could not renew connections'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
