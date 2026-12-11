import { createHmac, timingSafeEqual } from 'node:crypto'

/** Submissions faster than this after the form was rendered are treated as bots (SECURITY.md §3). */
export const MIN_FILL_MS = 3000

function sign(issuedAt: string, secret: string): string {
  return createHmac('sha256', secret).update(`contact-form:${issuedAt}`).digest('base64url')
}

/** A signed render timestamp: `<ms since epoch>.<HMAC>`. Put in a hidden field at render. */
export function issueFormToken(secret: string, now: number = Date.now()): string {
  const issuedAt = String(now)
  return `${issuedAt}.${sign(issuedAt, secret)}`
}

export type FormTokenCheck = 'ok' | 'forged' | 'too_fast'

/** Checks the signature and the minimum fill time. A missing or malformed token counts as forged. */
export function checkFormToken(token: unknown, secret: string, now: number = Date.now()): FormTokenCheck {
  if (typeof token !== 'string') return 'forged'
  const match = /^(\d{1,16})\.([\w-]{43})$/.exec(token)
  if (!match) return 'forged'

  const [, issuedAt, signature] = match
  const expected = Buffer.from(sign(issuedAt, secret))
  const given = Buffer.from(signature)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return 'forged'

  const elapsed = now - Number(issuedAt)
  // A token from the future is as suspicious as a too-fast one.
  return elapsed >= MIN_FILL_MS ? 'ok' : 'too_fast'
}
