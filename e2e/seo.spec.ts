import { expect, test } from '@playwright/test'
import en from '../messages/en.json'
import ja from '../messages/ja.json'

const BASE = 'http://localhost:3000'
const PATHS = ['/', '/teachers', '/curriculum', '/how-it-works', '/faq', '/contact'] as const
const LOCALES = [
  { prefix: '', lang: 'ja', og: 'ja_JP', alt: 'en_US', meta: ja.meta },
  { prefix: '/en', lang: 'en', og: 'en_US', alt: 'ja_JP', meta: en.meta },
] as const

const url = (prefix: string, path: string): string => (path === '/' ? prefix || '/' : `${prefix}${path}`)

for (const locale of LOCALES) {
  for (const path of PATHS) {
    const pageUrl = url(locale.prefix, path)

    test(`AC1 (${locale.lang}) ${pageUrl}: title, hreflang, Open Graph and Twitter tags`, async ({ page }) => {
      await page.goto(pageUrl)
      const head = page.locator('head')
      const content = (selector: string) => head.locator(selector).first().getAttribute('content')

      await expect(page).toHaveTitle(/Hoshida Dispatch/)
      const canonical = await head.locator('link[rel="canonical"]').getAttribute('href')
      expect(canonical?.replace(/\/$/, '')).toBe(`${BASE}${pageUrl}`.replace(/\/$/, ''))
      for (const hreflang of ['ja', 'en', 'x-default']) {
        await expect(head.locator(`link[rel="alternate"][hreflang="${hreflang}"]`)).toHaveCount(1)
      }

      expect(await content('meta[property="og:title"]')).toBe(await page.title())
      expect(await content('meta[property="og:description"]')).toBe(await content('meta[name="description"]'))
      expect(await content('meta[property="og:url"]')).toBe(canonical)
      expect(await content('meta[property="og:site_name"]')).toBe(locale.meta.siteName)
      expect(await content('meta[property="og:locale"]')).toBe(locale.og)
      expect(await content('meta[property="og:locale:alternate"]')).toBe(locale.alt)
      expect(await content('meta[property="og:type"]')).toBe('website')
      expect(await content('meta[property="og:image"]')).toBe(`${BASE}${locale.prefix}/og-image`)
      expect(await content('meta[property="og:image:width"]')).toBe('1200')
      expect(await content('meta[property="og:image:height"]')).toBe('630')
      expect(await content('meta[property="og:image:alt"]')).toBe(locale.meta.ogAlt)
      expect(await content('meta[name="twitter:card"]')).toBe('summary_large_image')
      expect(await content('meta[name="twitter:image"]')).toBe(`${BASE}${locale.prefix}/og-image`)
    })
  }

  test(`AC2 (${locale.lang}): the share image is a PNG`, async ({ request }) => {
    const response = await request.get(`${locale.prefix}/og-image`)
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toBe('image/png')
    const body = await response.body()
    expect(body.subarray(1, 4).toString()).toBe('PNG')
  })

  test(`AC5 (${locale.lang}): Home has one EducationalOrganization JSON-LD block, other pages none`, async ({ page }) => {
    await page.goto(url(locale.prefix, '/'))
    const blocks = page.locator('script[type="application/ld+json"]')
    await expect(blocks).toHaveCount(1)
    const data = JSON.parse((await blocks.textContent()) ?? '') as Record<string, unknown>
    expect(data['@type']).toBe('EducationalOrganization')
    expect(data.name).toBe(locale.meta.orgName)
    expect(data.telephone).toBe('+81-70-1877-7490')
    expect(data).not.toHaveProperty('aggregateRating')
    expect(data).not.toHaveProperty('openingHours')

    await page.goto(url(locale.prefix, '/faq'))
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0)
  })
}

test('AC3: sitemap.xml lists the 12 public URLs with hreflang alternates, no private pages', async ({ request }) => {
  const response = await request.get('/sitemap.xml')
  expect(response.status()).toBe(200)
  const xml = await response.text()
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
  expect(locs).toHaveLength(12)
  expect(locs).toContain(`${BASE}/`)
  expect(locs).toContain(`${BASE}/en/how-it-works`)
  expect(xml).not.toMatch(/parent-hub|kitchen-sink/)
  expect(xml).toContain(`hreflang="x-default" href="${BASE}/faq"`)
})

test('AC4: robots.txt blocks private paths and points at the sitemap', async ({ request }) => {
  const text = await (await request.get('/robots.txt')).text()
  for (const path of ['/parent-hub', '/kitchen-sink', '/en/kitchen-sink', '/api/']) {
    expect(text).toContain(`Disallow: ${path}`)
  }
  expect(text).toContain(`Sitemap: ${BASE}/sitemap.xml`)
})

test('AC6: /.well-known/security.txt is served as text', async ({ request }) => {
  const response = await request.get('/.well-known/security.txt')
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toContain('text/plain')
  expect(await response.text()).toMatch(/^Contact: mailto:/m)
})
