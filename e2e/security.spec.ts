import { expect, test } from '@playwright/test'
import { ALL_URLS, stubTurnstile } from './helpers'

const STATIC_HEADERS: Record<string, string> = {
  'strict-transport-security': 'max-age=63072000; includeSubDomains',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'x-frame-options': 'DENY',
  'cross-origin-opener-policy': 'same-origin',
}

const BASELINE_CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; connect-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"

function nonceOf(reportOnly: string | undefined): string {
  const match = /'nonce-([^']+)'/.exec(reportOnly ?? '')
  if (!match) throw new Error('No nonce in the Report-Only header')
  return match[1]
}

test('AC26: security headers on pages and a static asset', async ({ request }) => {
  const html = await (await request.get('/')).text()
  const css = /href="(\/_next\/static\/[^"]+\.css)"/.exec(html)?.[1]
  expect(css, 'a CSS asset link on /').toBeTruthy()

  for (const url of ['/', '/en/faq', '/parent-hub', css as string]) {
    const headers = (await request.get(url)).headers()
    for (const [name, value] of Object.entries(STATIC_HEADERS)) {
      expect(headers[name], `${name} on ${url}`).toBe(value)
    }
  }
})

test.describe('AC27: CSP', () => {
  test('Report-Only strict policy plus the enforcing baseline', async ({ request }) => {
    const headers = (await request.get('/')).headers()
    const nonce = nonceOf(headers['content-security-policy-report-only'])
    expect(headers['content-security-policy-report-only']).toBe(
      `default-src 'self'; script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self'; connect-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`,
    )
    // The test server runs over http, so no upgrade-insecure-requests.
    expect(headers['content-security-policy']).toBe(BASELINE_CSP)
  })

  test('each request gets a fresh nonce of at least 128 bits', async ({ request }) => {
    const nonces = new Set<string>()
    for (let i = 0; i < 3; i++) {
      const nonce = nonceOf((await request.get('/')).headers()['content-security-policy-report-only'])
      expect(nonce).toMatch(/^[A-Za-z0-9+/]+={0,2}$/)
      expect(Buffer.from(nonce, 'base64').length).toBeGreaterThanOrEqual(16)
      nonces.add(nonce)
    }
    expect(nonces.size).toBe(3)
  })
})

test('AC28: every script tag carries the response nonce', async ({ request }) => {
  for (const url of ['/', '/en/teachers', '/parent-hub']) {
    const response = await request.get(url)
    const nonce = nonceOf(response.headers()['content-security-policy-report-only'])
    const tags = (await response.text()).match(/<script\b[^>]*>/g) ?? []
    expect(tags.length, `scripts on ${url}`).toBeGreaterThan(0)
    for (const tag of tags) expect(tag, `${tag} on ${url}`).toContain(`nonce="${nonce}"`)
  }
})

test('AC29: no CSP console messages across pages, menu and language switch', async ({ page }) => {
  await stubTurnstile(page)
  const messages: string[] = []
  page.on('console', (message) => {
    if (/Content[ -]Security[ -]Policy/i.test(message.text())) messages.push(message.text())
  })

  for (const url of [...ALL_URLS, '/parent-hub']) {
    await page.goto(url)
    await page.waitForLoadState('networkidle')
  }

  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('/')
  await page.getByRole('button', { name: 'メニュー' }).click()
  await expect(page.locator('#mobile-menu')).toBeVisible()
  await page.locator('header').getByRole('link', { name: 'EN', exact: true }).click()
  await page.waitForURL(/\/en$/)
  await page.waitForLoadState('networkidle')

  expect(messages).toEqual([])
})
