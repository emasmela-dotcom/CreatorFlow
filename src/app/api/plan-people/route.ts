import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyAuth, isValidEmail } from '@/lib/auth'
import { peopleLimit, planPeopleNote, type PlanPeopleRole } from '@/lib/planPeople'

export const dynamic = 'force-dynamic'

async function ensureTable() {
  await db.execute({
    sql: `
      CREATE TABLE IF NOT EXISTS plan_people (
        owner_id VARCHAR(255) NOT NULL,
        member_id VARCHAR(255) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        PRIMARY KEY (owner_id, member_id)
      )
    `,
  })
  await db.execute({
    sql: `CREATE UNIQUE INDEX IF NOT EXISTS plan_people_member_id_key ON plan_people(member_id)`,
  })
}

async function loadUser(userId: string) {
  const result = await db.execute({
    sql: 'SELECT id, email, subscription_tier FROM users WHERE id::text = ?',
    args: [userId],
  })
  return result.rows[0] as { id: string; email: string; subscription_tier: string | null } | undefined
}

async function listForOwner(ownerId: string) {
  const result = await db.execute({
    sql: `
      SELECT u.email
      FROM plan_people p
      JOIN users u ON u.id::text = p.member_id
      WHERE p.owner_id = ?
      ORDER BY p.created_at ASC
    `,
    args: [ownerId],
  })
  return result.rows.map((row) => String((row as { email: string }).email))
}

function payload(options: {
  role: PlanPeopleRole
  ownerEmail: string
  memberEmails: string[]
  tier: string | null
}) {
  const limit = peopleLimit(options.tier)
  const count = 1 + options.memberEmails.length
  return {
    role: options.role,
    ownerEmail: options.ownerEmail,
    people: [
      { email: options.ownerEmail, isOwner: true },
      ...options.memberEmails.map((email) => ({ email, isOwner: false })),
    ],
    count,
    limit,
    note: planPeopleNote(options.tier),
    canAdd: options.role === 'owner' && (limit === null || count < limit),
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await verifyAuth(request)
    if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })
    await ensureTable()

    const membership = await db.execute({
      sql: 'SELECT owner_id FROM plan_people WHERE member_id = ?',
      args: [user.userId],
    })
    if (membership.rows.length > 0) {
      const ownerId = String((membership.rows[0] as { owner_id: string }).owner_id)
      const owner = await loadUser(ownerId)
      if (!owner) return NextResponse.json({ error: 'The plan owner account was not found.' }, { status: 404 })
      const memberEmails = await listForOwner(ownerId)
      return NextResponse.json(payload({
        role: 'member',
        ownerEmail: owner.email,
        memberEmails,
        tier: owner.subscription_tier,
      }))
    }

    const me = await loadUser(user.userId)
    if (!me) return NextResponse.json({ error: 'Your account was not found.' }, { status: 404 })
    const memberEmails = await listForOwner(me.id)
    return NextResponse.json(payload({
      role: 'owner',
      ownerEmail: me.email,
      memberEmails,
      tier: me.subscription_tier,
    }))
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Could not load the plan list.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await verifyAuth(request)
    if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })
    await ensureTable()

    const alreadyMember = await db.execute({
      sql: 'SELECT owner_id FROM plan_people WHERE member_id = ?',
      args: [user.userId],
    })
    if (alreadyMember.rows.length > 0) {
      return NextResponse.json({
        error: 'You are on someone else’s plan. The person who pays adds people.',
      }, { status: 403 })
    }

    const body = await request.json()
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'Type the email of their CreatorFlow account.' }, { status: 400 })
    }

    const me = await loadUser(user.userId)
    if (!me) return NextResponse.json({ error: 'Your account was not found.' }, { status: 404 })
    if (me.email.toLowerCase() === email) {
      return NextResponse.json({ error: 'That account is already the one who pays.' }, { status: 400 })
    }

    const limit = peopleLimit(me.subscription_tier)
    const memberEmails = await listForOwner(me.id)
    if (limit !== null && 1 + memberEmails.length >= limit) {
      return NextResponse.json({ error: planPeopleNote(me.subscription_tier) }, { status: 400 })
    }

    const found = await db.execute({
      sql: 'SELECT id, email FROM users WHERE lower(email) = ?',
      args: [email],
    })
    if (found.rows.length === 0) {
      return NextResponse.json({
        error: 'That email is not a CreatorFlow account yet. They need to sign up first.',
      }, { status: 404 })
    }
    const member = found.rows[0] as { id: string; email: string }

    const onOtherPlan = await db.execute({
      sql: 'SELECT owner_id FROM plan_people WHERE member_id = ? OR owner_id = ?',
      args: [member.id, member.id],
    })
    if (onOtherPlan.rows.length > 0) {
      return NextResponse.json({
        error: 'That account is already on a plan.',
      }, { status: 400 })
    }

    await db.execute({
      sql: 'INSERT INTO plan_people (owner_id, member_id) VALUES (?, ?)',
      args: [me.id, member.id],
    })

    const nextEmails = await listForOwner(me.id)
    return NextResponse.json(payload({
      role: 'owner',
      ownerEmail: me.email,
      memberEmails: nextEmails,
      tier: me.subscription_tier,
    }))
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Could not add that account.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
