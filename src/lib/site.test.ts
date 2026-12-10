import { describe, expect, it } from 'vitest'
import { routes, telHref, trialHref } from '@/lib/site'

describe('telHref', () => {
  it('AC20: builds a tel: link from a real number', () => {
    expect(telHref('06-1234-5678')).toBe('tel:0612345678')
  })

  it('AC20: returns null for a [placeholder]', () => {
    expect(telHref('[06XXXXXXXX]')).toBeNull()
  })

  it('AC20: returns null for an empty or too-short value', () => {
    expect(telHref('')).toBeNull()
    expect(telHref('12')).toBeNull()
  })
})

describe('routes', () => {
  it('AC14/AC18: exposes the six routes and the trial link', () => {
    expect(routes).toEqual({
      home: '/',
      teachers: '/teachers',
      curriculum: '/curriculum',
      how: '/how-it-works',
      faq: '/faq',
      contact: '/contact',
    })
    expect(trialHref).toBe('/contact?type=trial')
  })
})
