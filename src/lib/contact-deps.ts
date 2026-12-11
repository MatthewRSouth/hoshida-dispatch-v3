import 'server-only'
import type { ContactDeps, ContactLogger, LogFields } from '@/lib/contact-pipeline'
import { createFakeMailer, fakeVerifier } from '@/lib/contact-fakes'
import { createContactMailer } from '@/lib/contact-mailer'
import { env } from '@/lib/env'
import { createMemoryLimiter } from '@/lib/rate-limit'
import { createUpstashLimiter } from '@/lib/rate-limit-upstash'
import { createResendSender } from '@/lib/resend-sender'
import { createTurnstileVerifier, hostnamesFor, isTestSecret } from '@/lib/turnstile'

function write(level: 'info' | 'warn' | 'error', event: string, fields: LogFields): void {
  // One JSON line per event; fields are ids, outcomes and hashes only (see contact-pipeline.ts).
  console[level](JSON.stringify({ level, event, ...fields }))
}

export const contactLogger: ContactLogger = {
  info: (event, fields) => write('info', event, fields),
  warn: (event, fields) => write('warn', event, fields),
  error: (event, fields) => write('error', event, fields),
}

const isProduction = (): boolean => process.env.VERCEL_ENV === 'production'

// One in-memory limiter per server process, so e2e rate limit tests see earlier posts.
let memoryLimiter: ReturnType<typeof createMemoryLimiter> | undefined

/**
 * The real providers, or the fakes for e2e. Returns null (and logs which variables are missing,
 * by name) when the form can't work: the action then answers `unavailable`, never a fake success.
 */
export function getContactDeps(): ContactDeps | null {
  const formSecret = env.FORM_SIGNING_SECRET
  if (!formSecret) {
    contactLogger.error('contact.not_configured', { missing: 'FORM_SIGNING_SECRET' })
    return null
  }

  if (env.CONTACT_FAKE_PROVIDERS === '1') {
    if (isProduction()) {
      contactLogger.error('contact.fake_providers_refused', {})
      return null
    }
    memoryLimiter ??= createMemoryLimiter()
    return {
      limiter: memoryLimiter,
      verifier: fakeVerifier,
      mailer: createFakeMailer(contactLogger),
      logger: contactLogger,
      formSecret,
      now: Date.now,
    }
  }

  const required = {
    RESEND_API_KEY: env.RESEND_API_KEY,
    CONTACT_FROM_EMAIL: env.CONTACT_FROM_EMAIL,
    CONTACT_TO_EMAIL: env.CONTACT_TO_EMAIL,
    UPSTASH_REDIS_REST_URL: env.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN: env.UPSTASH_REDIS_REST_TOKEN,
    TURNSTILE_SECRET_KEY: env.TURNSTILE_SECRET_KEY,
  }
  const missing = Object.entries(required)
    .filter(([, value]) => !value)
    .map(([name]) => name)
  if (missing.length > 0) {
    contactLogger.error('contact.not_configured', { missing: missing.join(',') })
    return null
  }
  const { RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN, TURNSTILE_SECRET_KEY } =
    required as Record<keyof typeof required, string>

  if (isProduction() && isTestSecret(TURNSTILE_SECRET_KEY)) {
    contactLogger.error('contact.not_configured', { reason: 'turnstile_test_secret_in_production' })
    return null
  }

  return {
    limiter: createUpstashLimiter({
      url: UPSTASH_REDIS_REST_URL,
      token: UPSTASH_REDIS_REST_TOKEN,
      keySecret: formSecret,
    }),
    verifier: createTurnstileVerifier({
      secret: TURNSTILE_SECRET_KEY,
      hostnames: hostnamesFor(env.NEXT_PUBLIC_SITE_URL),
    }),
    mailer: createContactMailer({
      send: createResendSender(RESEND_API_KEY, contactLogger),
      from: CONTACT_FROM_EMAIL,
      to: CONTACT_TO_EMAIL,
      brochureUrl: env.BROCHURE_URL,
      logger: contactLogger,
    }),
    logger: contactLogger,
    formSecret,
    now: Date.now,
  }
}
