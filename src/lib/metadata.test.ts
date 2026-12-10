import { describe, expect, it } from 'vitest'
import { localeAlternates } from '@/lib/metadata'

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
