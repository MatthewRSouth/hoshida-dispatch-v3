import { describe, expect, it } from 'vitest'
import {
  BASELINE_CSP_HEADER,
  buildBaselineCsp,
  buildCsp,
  buildStaticSecurityHeaders,
} from '@/lib/security-headers'

const nonce = 'abc123=='

const STRICT_REPORT_ONLY =
  "default-src 'self'; script-src 'self' 'nonce-abc123==' 'strict-dynamic' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self'; connect-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"

const BASELINE =
  "default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; connect-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"

describe('buildCsp', () => {
  it('AC27: report-only mode emits the strict policy as Report-Only, without upgrade-insecure-requests', () => {
    expect(buildCsp({ nonce, isDev: false, mode: 'report-only' })).toEqual({
      name: 'Content-Security-Policy-Report-Only',
      value: STRICT_REPORT_ONLY,
    })
  })

  it('AC27: isDev adds unsafe-eval to script-src only', () => {
    const { value } = buildCsp({ nonce, isDev: true, mode: 'report-only' })
    expect(value).toBe(
      STRICT_REPORT_ONLY.replace(
        "script-src 'self'",
        "script-src 'self' 'unsafe-eval'",
      ),
    )
    expect(value.match(/unsafe-eval/g)).toHaveLength(1)
  })

  it('AC27: enforce mode makes the strict policy the enforcing header and adds upgrade-insecure-requests', () => {
    expect(buildCsp({ nonce, isDev: false, mode: 'enforce' })).toEqual({
      name: 'Content-Security-Policy',
      value: `${STRICT_REPORT_ONLY}; upgrade-insecure-requests`,
    })
  })
})

describe('buildBaselineCsp', () => {
  it("AC27: equals the old site's policy plus Turnstile over http", () => {
    expect(buildBaselineCsp({ isDev: false, https: false })).toBe(BASELINE)
  })

  it('AC27: adds upgrade-insecure-requests over https', () => {
    expect(buildBaselineCsp({ isDev: false, https: true })).toBe(
      `${BASELINE}; upgrade-insecure-requests`,
    )
  })

  it('AC27: isDev adds unsafe-eval to script-src only', () => {
    const value = buildBaselineCsp({ isDev: true, https: false })
    expect(value).toBe(BASELINE.replace("'unsafe-inline' https", "'unsafe-inline' 'unsafe-eval' https"))
  })
})

describe('buildStaticSecurityHeaders', () => {
  const find = (headers: { key: string; value: string }[], key: string): string | undefined =>
    headers.find((h) => h.key === key)?.value

  it('AC26: sets the six static headers exactly', () => {
    const headers = buildStaticSecurityHeaders({ mode: 'report-only', isDev: false, https: false })
    expect(find(headers, 'Strict-Transport-Security')).toBe('max-age=63072000; includeSubDomains')
    expect(find(headers, 'X-Content-Type-Options')).toBe('nosniff')
    expect(find(headers, 'Referrer-Policy')).toBe('strict-origin-when-cross-origin')
    expect(find(headers, 'Permissions-Policy')).toBe(
      'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    )
    expect(find(headers, 'X-Frame-Options')).toBe('DENY')
    expect(find(headers, 'Cross-Origin-Opener-Policy')).toBe('same-origin')
  })

  it('AC27: includes the baseline enforcing CSP in report-only mode', () => {
    const headers = buildStaticSecurityHeaders({ mode: 'report-only', isDev: false, https: false })
    expect(find(headers, BASELINE_CSP_HEADER)).toBe(BASELINE)
  })

  it('AC27: drops the baseline in enforce mode', () => {
    const headers = buildStaticSecurityHeaders({ mode: 'enforce', isDev: false, https: true })
    expect(find(headers, BASELINE_CSP_HEADER)).toBeUndefined()
  })
})
