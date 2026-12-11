/**
 * Security headers and Content-Security-Policy builders (docs/SECURITY.md §5).
 *
 * Two policies exist during the rollout:
 *  - the strict nonce policy, set per request by `src/proxy.ts`;
 *  - a baseline policy equal to the old site's, set statically by
 *    `next.config.ts`, so nothing that is enforced today is lost.
 * Phase 9 flips CSP_MODE to 'enforce', which drops the baseline.
 */

export type CspMode = 'report-only' | 'enforce'

/** The single switch Phase 9 flips. */
export const CSP_MODE: CspMode = 'report-only'

export const BASELINE_CSP_HEADER = 'Content-Security-Policy'

export interface HeaderEntry {
  key: string
  value: string
}

interface CspOptions {
  nonce: string
  isDev: boolean
  mode: CspMode
}

/** Strict nonce-based policy. Report-Only mode omits upgrade-insecure-requests. */
export function buildCsp({ nonce, isDev, mode }: CspOptions): { name: string; value: string } {
  const turnstile = 'https://challenges.cloudflare.com'
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' ${turnstile}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    `connect-src 'self' ${turnstile}`,
    `frame-src ${turnstile}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ]
  if (isDev) {
    directives[1] = directives[1].replace("script-src 'self'", "script-src 'self' 'unsafe-eval'")
  }
  if (mode === 'enforce') directives.push('upgrade-insecure-requests')

  return {
    name:
      mode === 'enforce' ? 'Content-Security-Policy' : 'Content-Security-Policy-Report-Only',
    value: directives.join('; '),
  }
}

/** The old site's policy, kept as an enforced floor until Phase 9. */
export function buildBaselineCsp({ isDev, https }: { isDev: boolean; https: boolean }): string {
  // Cloudflare Turnstile (contact form) is the one outside origin, as in the strict policy.
  const turnstile = 'https://challenges.cloudflare.com'
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} ${turnstile}`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "img-src 'self' data: blob:",
    `connect-src 'self' ${turnstile}`,
    `frame-src ${turnstile}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ]
  if (https) directives.push('upgrade-insecure-requests')
  return directives.join('; ')
}

/** Headers for `next.config.ts` `headers()`: static security headers + baseline CSP. */
export function buildStaticSecurityHeaders({
  mode,
  isDev,
  https,
}: {
  mode: CspMode
  isDev: boolean
  https: boolean
}): HeaderEntry[] {
  const headers: HeaderEntry[] = [
    { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    {
      key: 'Permissions-Policy',
      value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  ]
  if (mode === 'report-only') {
    headers.push({ key: BASELINE_CSP_HEADER, value: buildBaselineCsp({ isDev, https }) })
  }
  return headers
}
