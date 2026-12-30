import { db } from './db'

// USD per 1,000,000 tokens. These MUST match the current Anthropic price page
// for the model in use (ANTHROPIC_MODEL). Set for claude-sonnet-4-6.
const INPUT_USD_PER_MILLION_TOKENS = 3
const OUTPUT_USD_PER_MILLION_TOKENS = 15

let tableReady = false

async function ensureTable(): Promise<void> {
  if (tableReady) return
  await db.execute({
    sql: `
      CREATE TABLE IF NOT EXISTS claude_credit_ledger (
        id SERIAL PRIMARY KEY,
        kind VARCHAR(20) NOT NULL CHECK (kind IN ('purchase', 'usage')),
        amount_usd NUMERIC(14, 6) NOT NULL,
        input_tokens INTEGER,
        output_tokens INTEGER,
        note TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `,
  })
  tableReady = true
}

/** Purchases minus usage cost, in dollars. */
export async function getClaudeBalanceUsd(): Promise<number> {
  await ensureTable()
  const result = await db.execute({
    sql: `
      SELECT COALESCE(SUM(CASE WHEN kind = 'purchase' THEN amount_usd ELSE -amount_usd END), 0) AS balance
      FROM claude_credit_ledger
    `,
  })
  // db.execute returns no rows when the database is not configured
  if (result.rows.length === 0) {
    throw new Error('Could not read the Claude credit balance.')
  }
  return Number(result.rows[0].balance)
}

export async function recordClaudePurchase(amountUsd: number, note: string): Promise<void> {
  if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
    throw new Error('amountUsd must be a number above 0.')
  }
  await ensureTable()
  const result = await db.execute({
    sql: `
      INSERT INTO claude_credit_ledger (kind, amount_usd, note)
      VALUES ('purchase', ?, ?)
      RETURNING id
    `,
    args: [amountUsd, note],
  })
  if (result.rows.length === 0) {
    throw new Error('The purchase was not saved.')
  }
}

export async function recordClaudeUsage(inputTokens: number, outputTokens: number): Promise<void> {
  if (!Number.isInteger(inputTokens) || !Number.isInteger(outputTokens)) {
    throw new Error('Claude did not return token counts.')
  }
  const costUsd =
    (inputTokens * INPUT_USD_PER_MILLION_TOKENS +
      outputTokens * OUTPUT_USD_PER_MILLION_TOKENS) /
    1_000_000

  await ensureTable()
  const result = await db.execute({
    sql: `
      INSERT INTO claude_credit_ledger (kind, amount_usd, input_tokens, output_tokens)
      VALUES ('usage', ?, ?, ?)
      RETURNING id
    `,
    args: [costUsd, inputTokens, outputTokens],
  })
  if (result.rows.length === 0) {
    throw new Error('The usage was not saved.')
  }
}

export async function hasClaudeCredits(): Promise<boolean> {
  return (await getClaudeBalanceUsd()) > 0
}
