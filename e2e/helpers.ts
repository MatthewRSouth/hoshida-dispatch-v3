import type { Page } from '@playwright/test'

/**
 * Stand-in for Cloudflare's Turnstile script: renders the hidden token input the real widget adds.
 * The token is `window.__turnstileToken` (set with addInitScript) or a passing one. Specs never
 * depend on Cloudflare: the real widget keeps the network busy (no `networkidle`) and may be offline.
 */
const FAKE_TURNSTILE = `
window.turnstile = {
  render(el, options) {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = options['response-field-name']
    input.value = window.__turnstileToken || 'fake-pass'
    el.appendChild(input)
    return 'fake-widget'
  },
  reset() {},
  remove() {},
}`

export async function stubTurnstile(page: Page): Promise<void> {
  await page.route('https://challenges.cloudflare.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/javascript', body: FAKE_TURNSTILE }),
  )
}

export const SUB_ROUTES = ['/teachers', '/curriculum', '/how-it-works', '/faq', '/contact'] as const

/** The 12 URLs: six routes in Japanese (no prefix) and in English (/en). */
export const ALL_URLS: string[] = [
  '/',
  ...SUB_ROUTES,
  '/en',
  ...SUB_ROUTES.map((route) => `/en${route}`),
]

/** The dev-only UI kitchen sink (ENABLE_KITCHEN_SINK=1). Kept out of ALL_URLS: it is not a real page. */
export const KS_URLS = ['/kitchen-sink', '/en/kitchen-sink'] as const
