import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildRobots, buildSitemap } from '@/lib/seo-files'

const SITE = 'https://hoshidadispatch.com'

describe('buildSitemap', () => {
  const sitemap = buildSitemap(SITE)
  const urls = sitemap.map((entry) => entry.url)

  it('AC3: lists the 6 public pages in both locales, absolute', () => {
    expect(urls).toHaveLength(12)
    expect(urls).toContain('https://hoshidadispatch.com/')
    expect(urls).toContain('https://hoshidadispatch.com/en')
    expect(urls).toContain('https://hoshidadispatch.com/how-it-works')
    expect(urls).toContain('https://hoshidadispatch.com/en/contact')
  })

  it('AC3: leaves out Parent Hub and the kitchen sink', () => {
    expect(urls.some((url) => /parent-hub|kitchen-sink/.test(url))).toBe(false)
  })

  it('AC3: each entry has ja, en and x-default alternates', () => {
    const teachersEn = sitemap.find((entry) => entry.url === `${SITE}/en/teachers`)
    expect(teachersEn?.alternates?.languages).toEqual({
      ja: `${SITE}/teachers`,
      en: `${SITE}/en/teachers`,
      'x-default': `${SITE}/teachers`,
    })
  })
})

describe('buildRobots', () => {
  it('AC4: allows the site, blocks private paths and points at the sitemap', () => {
    expect(buildRobots(SITE)).toEqual({
      rules: { userAgent: '*', allow: '/', disallow: ['/parent-hub', '/kitchen-sink', '/en/kitchen-sink', '/api/'] },
      sitemap: `${SITE}/sitemap.xml`,
    })
  })
})

describe('security.txt', () => {
  const text = readFileSync('public/.well-known/security.txt', 'utf8')

  it('AC6: has Contact, Preferred-Languages and Canonical', () => {
    expect(text).toMatch(/^Contact: mailto:\S+@\S+$/m)
    expect(text).toMatch(/^Preferred-Languages: ja, en$/m)
    expect(text).toMatch(/^Canonical: https:\/\/hoshidadispatch\.com\/\.well-known\/security\.txt$/m)
  })

  it('AC6: Expires is at least 30 days away (renew it yearly; RFC 9116 says under a year)', () => {
    const expires = Date.parse(text.match(/^Expires: (\S+)$/m)?.[1] ?? '')
    const days = (expires - Date.now()) / 86_400_000
    expect(days).toBeGreaterThan(30)
    expect(days).toBeLessThanOrEqual(366)
  })
})
