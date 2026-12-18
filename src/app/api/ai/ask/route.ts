import { NextRequest, NextResponse } from 'next/server'
import { verifyAuth } from '@/lib/auth'
import { canMakeAICall, logAICall } from '@/lib/usageTracking'
import { callLLM } from '@/lib/ai/llm'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const user = await verifyAuth(request)
    if (!user) {
      return NextResponse.json({ error: 'Sign in to ask.' }, { status: 401 })
    }

    const body = await request.json()
    const question = typeof body?.question === 'string' ? body.question.trim() : ''
    const about = typeof body?.about === 'string' ? body.about.trim() : ''
    if (!question) {
      return NextResponse.json({ error: 'Type a question.' }, { status: 400 })
    }

    const limitCheck = await canMakeAICall(user.userId)
    if (!limitCheck.allowed) {
      return NextResponse.json(
        { error: limitCheck.message || 'AI call limit exceeded' },
        { status: 403 }
      )
    }

    const result = await callLLM({
      messages: [
        {
          role: 'system',
          content:
            'You are AI Coach for CreatorFlow365. When a piece from the project is included, answer about that piece. Do not switch to a different topic. Use plain words. Do not invent prices, features, or platform rules.',
        },
        {
          role: 'user',
          content: about
            ? `Piece from the project:\n${about}\n\nQuestion:\n${question}`
            : question,
        },
      ],
      userId: user.userId,
      temperature: 0.4,
      maxTokens: 800,
    })

    if (!result.ok) {
      return NextResponse.json({ error: result.error || 'Could not answer.' }, { status: 500 })
    }

    await logAICall(user.userId, 'AI Coach', '/api/ai/ask')

    return NextResponse.json({ answer: result.text })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Could not answer.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
