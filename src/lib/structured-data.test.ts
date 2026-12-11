import { describe, expect, it } from 'vitest'
import { organizationJsonLd, serializeJsonLd, toInternationalJpPhone, type OrganizationFacts } from '@/lib/structured-data'

const facts: OrganizationFacts = {
  siteUrl: 'https://hoshidadispatch.com',
  name: '星田ディスパッチ',
  alternateName: 'Hoshida Dispatch',
  description: 'desc',
  telephone: '070-1877-7490',
  email: 'contact@hoshidadispatch.com',
  parentOrganizationName: '星田インターナショナルスクール',
  addressLocality: '交野市',
  addressRegion: '大阪府',
  inLanguage: 'ja',
}

describe('toInternationalJpPhone', () => {
  it('turns a mobile number into +81 form', () => {
    expect(toInternationalJpPhone('070-1877-7490')).toBe('+81-70-1877-7490')
  })
  it('refuses a placeholder', () => {
    expect(toInternationalJpPhone('[070-0000-0000]')).toBeNull()
    expect(toInternationalJpPhone('[電話番号]')).toBeNull()
    expect(toInternationalJpPhone('06-1234-5678')).toBeNull()
  })
})

describe('organizationJsonLd', () => {
  const ld = organizationJsonLd(facts)

  it('AC5: is an EducationalOrganization at the site root', () => {
    expect(ld['@type']).toBe('EducationalOrganization')
    expect(ld.url).toBe('https://hoshidadispatch.com/')
    expect(ld['@id']).toBe('https://hoshidadispatch.com/#organization')
    expect(ld.telephone).toBe('+81-70-1877-7490')
  })

  it('AC5: holds only confirmed facts (no street, hours, area, reviews, logo)', () => {
    expect(Object.keys(ld).sort()).toEqual(
      ['@context', '@id', '@type', 'address', 'alternateName', 'description', 'email', 'inLanguage', 'name', 'parentOrganization', 'telephone', 'url'].sort(),
    )
    expect(ld.address).toEqual({ '@type': 'PostalAddress', addressLocality: '交野市', addressRegion: '大阪府', addressCountry: 'JP' })
  })
})

describe('organizationJsonLd with a placeholder phone', () => {
  it('leaves telephone out instead of publishing a placeholder', () => {
    expect(organizationJsonLd({ ...facts, telephone: '[電話番号]' })).not.toHaveProperty('telephone')
  })
})

describe('serializeJsonLd', () => {
  it('escapes < so a value cannot close the script tag', () => {
    const out = serializeJsonLd({ name: '</script><script>alert(1)</script>' })
    expect(out).not.toContain('<')
    expect(JSON.parse(out)).toEqual({ name: '</script><script>alert(1)</script>' })
  })
})
