import type { ContactVerifier, VerifyOutcome } from '@/lib/contact-pipeline'

export const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
export const TURNSTILE_ACTION = 'contact'

/**
 * Cloudflare's dummy secrets (always pass / always fail / token already spent). They answer with
 * a fixed hostname and no action, so those two checks are skipped for them. Never in production.
 */
export const isTestSecret = (secret: string): boolean => /^[123]x0+AA$/.test(secret)

export interface TurnstileOptions {
  secret: string
  /** Hostnames our widget runs on, e.g. hoshidadispatch.com and www.hoshidadispatch.com. */
  hostnames: readonly string[]
  fetchFn?: typeof fetch
  timeoutMs?: number
}

interface SiteverifyResponse {
  success?: unknown
  hostname?: unknown
  action?: unknown
}

/** Server-side Turnstile check (SECURITY.md §3): success, our hostname and action `contact`. */
export function createTurnstileVerifier({
  secret,
  hostnames,
  fetchFn = fetch,
  timeoutMs = 5000,
}: TurnstileOptions): ContactVerifier {
  const skipClaims = isTestSecret(secret)

  return {
    async verify(token: string, ip: string, idempotencyKey: string): Promise<VerifyOutcome> {
      const body = new URLSearchParams({ secret, response: token, idempotency_key: idempotencyKey })
      if (ip !== 'unknown') body.set('remoteip', ip)

      let data: SiteverifyResponse
      try {
        const response = await fetchFn(SITEVERIFY_URL, {
          method: 'POST',
          body,
          signal: AbortSignal.timeout(timeoutMs),
        })
        if (!response.ok) return 'unavailable'
        data = (await response.json()) as SiteverifyResponse
      } catch {
        return 'unavailable'
      }

      if (data.success !== true) return 'failed'
      if (skipClaims) return 'ok'
      if (typeof data.hostname !== 'string' || !hostnames.includes(data.hostname)) return 'failed'
      if (data.action !== TURNSTILE_ACTION) return 'failed'
      return 'ok'
    },
  }
}

/** The site's hostname plus its www twin. */
export function hostnamesFor(siteUrl: string): string[] {
  const host = new URL(siteUrl).hostname
  return host.startsWith('www.') ? [host, host.slice(4)] : [host, `www.${host}`]
}
