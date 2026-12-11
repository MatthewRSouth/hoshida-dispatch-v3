import { describe, expect, it } from 'vitest'
import { fieldsFor, inquiryIndex, inquiryTypes, isInquiryType, parseInquiryType } from '@/lib/contact'
import { brochureHref, contactOtherHref, pricingHref, trialHref } from '@/lib/site'

describe('parseInquiryType', () => {
  it('AC7: accepts each known type', () => {
    for (const type of inquiryTypes) expect(parseInquiryType(type)).toBe(type)
  })

  it('AC7: falls back to trial for missing, unknown, wrong-case or repeated values', () => {
    expect(parseInquiryType(undefined)).toBe('trial')
    expect(parseInquiryType('')).toBe('trial')
    expect(parseInquiryType('Pricing')).toBe('trial')
    expect(parseInquiryType('<script>')).toBe('trial')
    expect(parseInquiryType(['pricing', 'other'])).toBe('trial')
  })

  it('AC7: every site CTA carries a type the form understands', () => {
    for (const href of [trialHref, pricingHref, brochureHref, contactOtherHref]) {
      const type = new URL(href, 'http://localhost').searchParams.get('type')
      expect(isInquiryType(type)).toBe(true)
    }
  })
})

describe('inquiryIndex', () => {
  it('AC9: matches the order of the message arrays', () => {
    expect(inquiryTypes.map(inquiryIndex)).toEqual([0, 1, 2, 3])
  })
})

describe('fieldsFor', () => {
  it('AC9: trial asks for location and preferred dates', () => {
    expect(fieldsFor('trial')).toEqual({ location: true, preferredDates: true })
  })

  it('AC9: pricing and other ask for location only', () => {
    expect(fieldsFor('pricing')).toEqual({ location: true, preferredDates: false })
    expect(fieldsFor('other')).toEqual({ location: true, preferredDates: false })
  })

  it('AC9: brochure asks for neither', () => {
    expect(fieldsFor('brochure')).toEqual({ location: false, preferredDates: false })
  })
})
