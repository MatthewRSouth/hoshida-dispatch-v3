import { createHash } from 'node:crypto'
import type { ContactResult } from '@/lib/contact'
import { normaliseEmail, parseContact, type ContactSubmission } from '@/lib/contact-schema'
import { checkFormToken } from '@/lib/form-token'

/** What a rate limit check can say. `unavailable` = the store (Upstash) could not be reached. */
export type LimitOutcome = 'ok' | 'limited' | 'unavailable'

export interface ContactRateLimiter {
  /** 5 / 10 min and 20 / day per IP. Fails open. */
  checkIp(ip: string): Promise<LimitOutcome>
  /** 3 / hour per normalised address. Fails open. */
  checkEmail(normalisedEmail: string): Promise<LimitOutcome>
  /** 200 / day in total. Fails closed. */
  checkGlobal(): Promise<LimitOutcome>
}

export type VerifyOutcome = 'ok' | 'failed' | 'unavailable'

export interface ContactVerifier {
  /** Cloudflare Turnstile Siteverify. */
  verify(token: string, ip: string, idempotencyKey: string): Promise<VerifyOutcome>
}

export type SendOutcome = 'sent' | 'failed'

export interface ContactMailer {
  /** Sends the staff notification, then the auto-reply. `failed` only when the staff mail failed. */
  send(submission: ContactSubmission, context: { requestId: string; idempotencyKey: string }): Promise<SendOutcome>
}

/** Structured, PII-free log fields: ids, outcomes and hashes only. */
export type LogFields = Record<string, string | number | boolean | undefined>

export interface ContactLogger {
  info(event: string, fields: LogFields): void
  warn(event: string, fields: LogFields): void
  error(event: string, fields: LogFields): void
}

export interface ContactDeps {
  limiter: ContactRateLimiter
  verifier: ContactVerifier
  mailer: ContactMailer
  logger: ContactLogger
  /** HMAC secret for the render timestamp (FORM_SIGNING_SECRET). */
  formSecret: string
  now(): number
}

export interface ContactRequest {
  /** Form values by field name (type, locale, school, …). Unknown keys are ignored. */
  fields: Record<string, unknown>
  honeypot: unknown
  formToken: unknown
  turnstileToken: unknown
  ip: string
  /** A UUID: correlates the logs and is Turnstile's idempotency key. */
  requestId: string
}

const UNAVAILABLE: ContactResult = { ok: false, code: 'unavailable' }
/** What bots get: it looks exactly like a real success, and nothing is sent. */
const FAKE_SUCCESS: ContactResult = { ok: true }

const sha256 = (value: string): string => createHash('sha256').update(value).digest('hex')

/** A short, one-way tag for correlating logs without storing the address. */
export const logHash = (value: string): string => sha256(`contact-log:${value}`).slice(0, 12)

/**
 * The contact Server Action's checks, in the order CLAUDE.md and SECURITY.md §3–4 require:
 * rate limit → Turnstile → honeypot / min fill time → zod → send.
 *
 * The per-IP limit runs before anything else. The per-address and global limits need a valid
 * address and only protect what is sent, so they run right before sending: counting junk posts
 * against the global cap would let a bot lock the form for everyone.
 */
export async function submitContact(request: ContactRequest, deps: ContactDeps): Promise<ContactResult> {
  const { logger } = deps
  const { requestId } = request
  const ipTag = logHash(request.ip)

  // 1. Rate limit (per IP). Fails open: Turnstile and the honeypot still apply.
  const ipLimit = await deps.limiter.checkIp(request.ip)
  if (ipLimit === 'limited') {
    logger.warn('contact.rate_limited', { requestId, scope: 'ip', ip: ipTag })
    return UNAVAILABLE
  }
  if (ipLimit === 'unavailable') {
    logger.error('contact.rate_limit_unavailable', { requestId, scope: 'ip', failOpen: true })
  }

  // 2. Turnstile, verified on the server. Fails closed.
  const token = typeof request.turnstileToken === 'string' ? request.turnstileToken : ''
  if (token === '' || token.length > 2048) {
    logger.warn('contact.turnstile_missing', { requestId, ip: ipTag })
    return { ok: false, code: 'verification_failed' }
  }
  const verified = await deps.verifier.verify(token, request.ip, requestId)
  if (verified === 'failed') {
    logger.warn('contact.turnstile_failed', { requestId, ip: ipTag })
    return { ok: false, code: 'verification_failed' }
  }
  if (verified === 'unavailable') {
    logger.error('contact.turnstile_unavailable', { requestId })
    return UNAVAILABLE
  }

  // 3. Honeypot and minimum fill time. Bots get a fake success.
  if (typeof request.honeypot === 'string' && request.honeypot !== '') {
    logger.warn('contact.honeypot', { requestId, ip: ipTag })
    return FAKE_SUCCESS
  }
  const tokenCheck = checkFormToken(request.formToken, deps.formSecret, deps.now())
  if (tokenCheck !== 'ok') {
    logger.warn('contact.form_token', { requestId, ip: ipTag, reason: tokenCheck })
    return FAKE_SUCCESS
  }

  // 4. zod: the server's truth.
  const parsed = parseContact(request.fields)
  if (!parsed.ok) {
    logger.info('contact.invalid', { requestId, fields: Object.keys(parsed.fieldErrors).join(',') })
    return { ok: false, code: 'invalid', fieldErrors: parsed.fieldErrors }
  }
  const submission = parsed.data
  const email = normaliseEmail(submission.email)
  const emailTag = logHash(email)

  // Per-address limit (fails open) and the global cap (fails closed).
  const emailLimit = await deps.limiter.checkEmail(email)
  if (emailLimit === 'limited') {
    logger.warn('contact.rate_limited', { requestId, scope: 'email', email: emailTag })
    return UNAVAILABLE
  }
  if (emailLimit === 'unavailable') {
    logger.error('contact.rate_limit_unavailable', { requestId, scope: 'email', failOpen: true })
  }
  const globalLimit = await deps.limiter.checkGlobal()
  if (globalLimit !== 'ok') {
    logger.error('contact.rate_limited', { requestId, scope: 'global', outcome: globalLimit })
    return UNAVAILABLE
  }

  // 5. Send. The same form render + same content gives the same key, so a double submit sends once.
  const idempotencyKey = sha256(`${String(request.formToken)}|${JSON.stringify(submission)}`).slice(0, 48)
  const sent = await deps.mailer.send(submission, { requestId, idempotencyKey })
  if (sent === 'failed') {
    logger.error('contact.send_failed', { requestId, type: submission.type })
    return UNAVAILABLE
  }

  logger.info('contact.sent', { requestId, type: submission.type, locale: submission.locale, email: emailTag })
  return { ok: true }
}
