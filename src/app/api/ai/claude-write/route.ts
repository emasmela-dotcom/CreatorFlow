import { NextRequest, NextResponse } from 'next/server'
import { verifyAuth } from '@/lib/auth'
import { canMakeClaudeCall, logAICall } from '@/lib/usageTracking'
import { callClaude } from '@/lib/ai/llm'
import { canUsePaidTools, CLAUDE_MAX_WORDS } from '@/lib/aiUsagePolicy'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

/** Cuts text to the word cap, ending on a full sentence or line when one is close enough. */
function limitWords(text: string, maxWords: number): string {
  const words = Array.from(text.matchAll(/\S+/g))
  if (words.length <= maxWords) return text

  const last = words[maxWords - 1]
  const cut = text.slice(0, (last.index ?? 0) + last[0].length)
  const sentence = cut.match(/^[\s\S]*(?:[.!?]["'”’)]*(?=\s|$)|(?=\n))/)?.[0].trimEnd()

  return sentence && sentence.length >= cut.length * 0.6 ? sentence : cut
}

export async function POST(request: NextRequest) {
  const user = await verifyAuth(request)
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let topic = ''
  try {
    const body = await request.json()
    topic = String(body?.topic || '').trim()
  } catch {
    return NextResponse.json({ error: 'Could not read the request.' }, { status: 400 })
  }

  if (!topic) {
    return NextResponse.json({ error: 'Type what to write about.' }, { status: 400 })
  }

  let plan: string | null = null
  try {
    const userResult = await db.execute({
      sql: 'SELECT subscription_tier FROM users WHERE id = ?',
      args: [user.userId],
    })
    plan = (userResult.rows[0] as { subscription_tier?: string | null } | undefined)?.subscription_tier || null
  } catch {
    plan = null
  }

  if (!canUsePaidTools(user.email, plan)) {
    return NextResponse.json(
      { error: 'Claude is on a paid plan. You can see it. Use starts when you pay.' },
      { status: 403 }
    )
  }

  const limit = await canMakeClaudeCall(user.userId)
  if (!limit.allowed) {
    return NextResponse.json({ error: limit.message }, { status: 429 })
  }

  const result = await callClaude({
    userId: user.userId,
    temperature: 0.7,
    // Stops Anthropic generating (and billing) far past the word cap
    maxTokens: Math.ceil(CLAUDE_MAX_WORDS * 2.5),
    messages: [
      {
        role: 'system',
        content: `You write social posts for CreatorFlow365. Stay on the topic. Write a full draft the user can edit, in ${CLAUDE_MAX_WORDS} words or fewer. Do not invent unrelated subjects.`,
      },
      {
        role: 'user',
        content: topic,
      },
    ],
  })

  if (!result.ok) {
    const status = result.code === 'NOT_CONFIGURED' ? 503 : result.code === 'USAGE_LIMIT' ? 429 : 502
    return NextResponse.json({ error: result.error }, { status })
  }

  await logAICall(limit.planOwnerId, 'Claude', '/api/ai/claude-write')

  return NextResponse.json({ success: true, content: limitWords(result.text, CLAUDE_MAX_WORDS) })
}
