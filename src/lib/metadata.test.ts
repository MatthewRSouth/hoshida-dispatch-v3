import { describe, expect, it } from 'vitest'
import { localeAlternates, pageMetadata } from '@/lib/metadata'

describe('localeAlternates', () => {
  it('AC11: Japanese home is canonical at "/" with ja, en and x-default alternates', () => {
    expect(localeAlternates('/', 'ja')).toEqual({
      canonical: '/',
      languages: { ja: '/', en: '/en', 'x-default': '/' },
    })
  })

  it('AC11: English home is canonical at "/en" (no trailing slash)', () => {
    expect(localeAlternates('/', 'en').canonical).toBe('/en')
  })

  it('AC11: a sub-page in English is prefixed and keeps the Japanese alternate unprefixed', () => {
    expect(localeAlternates('/teachers', 'en')).toEqual({
      canonical: '/en/teachers',
      languages: { ja: '/teachers', en: '/en/teachers', 'x-default': '/teachers' },
    })
  })
})

describe('pageMetadata', () => {
  const input = { path: '/faq', title: 'T', description: 'D', siteName: 'Hoshida Dispatch', imageAlt: 'A' } as const
  const image = (url: string) => ({ url, width: 1200, height: 630, alt: 'A', type: 'image/png' })

  it('AC1: Japanese page has og:url = canonical, ja_JP locale with en_US alternate, large card', () => {
    const meta = pageMetadata({ ...input, locale: 'ja' })
    expect(meta.alternates?.canonical).toBe('/faq')
    expect(meta.openGraph).toEqual({
      type: 'website',
      url: '/faq',
      siteName: 'Hoshida Dispatch',
      title: 'T',
      description: 'D',
      locale: 'ja_JP',
      alternateLocale: ['en_US'],
      images: [image('/og-image')],
    })
    expect(meta.twitter).toEqual({ card: 'summary_large_image', title: 'T', description: 'D', images: [image('/og-image')] })
  })

  it('AC1: English page points og:url at the /en path', () => {
    const meta = pageMetadata({ ...input, locale: 'en' })
    expect(meta.openGraph).toMatchObject({ url: '/en/faq', locale: 'en_US', alternateLocale: ['ja_JP'], images: [image('/en/og-image')] })
  })
})
