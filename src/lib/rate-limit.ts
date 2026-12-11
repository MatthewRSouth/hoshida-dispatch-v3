import { createHmac } from 'node:crypto'
import type { ContactRateLimiter, LimitOutcome } from '@/lib/contact-pipeline'

/** A sliding window: at most `max` hits in `windowMs`. */
export interface WindowRule {
  name: string
  max: number
  windowMs: number
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/** docs/SECURITY.md §3, Layer B. */
export const contactLimits = {
  ip: [
    { name: 'ip-10m', max: 5, windowMs: 10 * MINUTE },
    { name: 'ip-1d', max: 20, windowMs: DAY },
  ],
  email: [{ name: 'email-1h', max: 3, windowMs: HOUR }],
  global: [{ name: 'global-1d', max: 200, windowMs: DAY }],
} as const satisfies Record<'ip' | 'email' | 'global', readonly WindowRule[]>

/**
 * Rate limit keys are HMACs, so the store never holds a raw IP or email address.
 * The secret is FORM_SIGNING_SECRET.
 */
export function limitKey(scope: string, value: string, secret: string): string {
  return `${scope}:${createHmac('sha256', secret).update(`${scope}:${value}`).digest('base64url')}`
}

/**
 * In-memory limiter with the same rules, for e2e tests (CONTACT_FAKE_PROVIDERS) and unit tests.
 * Per process only: never used in production.
 */
export function createMemoryLimiter(now: () => number = Date.now): ContactRateLimiter {
  const hits = new Map<string, number[]>()

  function hit(rules: readonly WindowRule[], key: string): LimitOutcome {
    const time = now()
    // Check every window first, then count the hit in all of them (like several Upstash limiters).
    const blocked = rules.some((rule) => {
      const recent = (hits.get(`${rule.name}:${key}`) ?? []).filter((at) => time - at < rule.windowMs)
      hits.set(`${rule.name}:${key}`, recent)
      return recent.length >= rule.max
    })
    if (blocked) return 'limited'
    for (const rule of rules) hits.get(`${rule.name}:${key}`)?.push(time)
    return 'ok'
  }

  return {
    checkIp: async (ip) => hit(contactLimits.ip, ip),
    checkEmail: async (email) => hit(contactLimits.email, email),
    checkGlobal: async () => hit(contactLimits.global, 'all'),
  }
}
