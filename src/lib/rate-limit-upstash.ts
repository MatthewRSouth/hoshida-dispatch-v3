import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import type { ContactRateLimiter, LimitOutcome } from '@/lib/contact-pipeline'
import { contactLimits, limitKey, type WindowRule } from '@/lib/rate-limit'

export interface UpstashLimiterOptions {
  url: string
  token: string
  /** HMAC secret for the keys (FORM_SIGNING_SECRET). */
  keySecret: string
}

/** Upstash gives up after this and the check counts as `unavailable`. */
const TIMEOUT_MS = 2000

function toDuration(windowMs: number): `${number} m` | `${number} h` | `${number} d` {
  if (windowMs % 86_400_000 === 0) return `${windowMs / 86_400_000} d`
  if (windowMs % 3_600_000 === 0) return `${windowMs / 3_600_000} h`
  return `${windowMs / 60_000} m`
}

/** Upstash sliding windows (HTTP, so it works in serverless functions). */
export function createUpstashLimiter({ url, token, keySecret }: UpstashLimiterOptions): ContactRateLimiter {
  const redis = new Redis({ url, token })
  const build = (rule: WindowRule): Ratelimit =>
    new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(rule.max, toDuration(rule.windowMs)),
      prefix: `hd:contact:${rule.name}`,
      timeout: TIMEOUT_MS,
      analytics: false,
    })

  const ipLimiters = contactLimits.ip.map(build)
  const emailLimiters = contactLimits.email.map(build)
  const globalLimiters = contactLimits.global.map(build)

  async function check(limiters: readonly Ratelimit[], key: string): Promise<LimitOutcome> {
    try {
      const results = await Promise.all(limiters.map((limiter) => limiter.limit(key)))
      // On a timeout Upstash answers success: true; the pipeline decides whether that fails open.
      if (results.some((result) => result.reason === 'timeout')) return 'unavailable'
      return results.every((result) => result.success) ? 'ok' : 'limited'
    } catch {
      return 'unavailable'
    }
  }

  return {
    checkIp: (ip) => check(ipLimiters, limitKey('ip', ip, keySecret)),
    checkEmail: (email) => check(emailLimiters, limitKey('email', email, keySecret)),
    checkGlobal: () => check(globalLimiters, 'global'),
  }
}
