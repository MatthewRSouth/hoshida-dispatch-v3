import { describe, expect, it } from 'vitest'
import { brochureHref, contactOtherHref, pricingHref, routes, telHref, trialHref } from '@/lib/site'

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

describe('contact links', () => {
  it('How it works AC6: trial, pricing and brochure CTAs carry their inquiry type', () => {
    expect(trialHref).toBe('/contact?type=trial')
    expect(pricingHref).toBe('/contact?type=pricing')
    expect(brochureHref).toBe('/contact?type=brochure')
  })
})

describe('contactOtherHref', () => {
  it('FAQ AC6: preselects the "other" inquiry type on the contact page', () => {
    expect(contactOtherHref).toBe('/contact?type=other')
  })
})
