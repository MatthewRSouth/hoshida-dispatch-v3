/**
 * JSON-LD for the Home page. Only confirmed facts go here (docs/CONTENT-TODO.md):
 * no street address, opening hours, service area, founding date, logo or reviews
 * until Matthew supplies them.
 */
export interface OrganizationFacts {
  siteUrl: string
  name: string
  alternateName: string
  description: string
  telephone: string
  email: string
  parentOrganizationName: string
  addressLocality: string
  addressRegion: string
  inLanguage: string
}

export type JsonLd = Record<string, unknown>

/**
 * `+81` international form of a Japanese mobile number like 070-1877-7490, or null for
 * anything else (a `[placeholder]`, a landline format we don't split yet), so it is left out.
 */
export function toInternationalJpPhone(phone: string): string | null {
  if (/[^\d\-\s()]/.test(phone)) return null
  const digits = phone.replace(/\D/g, '')
  if (!/^0[789]0\d{8}$/.test(digits)) return null
  return `+81-${digits.slice(1, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`
}

export function organizationJsonLd(facts: OrganizationFacts): JsonLd {
  const url = new URL('/', facts.siteUrl).href
  const telephone = toInternationalJpPhone(facts.telephone)
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    '@id': `${url}#organization`,
    name: facts.name,
    alternateName: facts.alternateName,
    url,
    description: facts.description,
    ...(telephone ? { telephone } : {}),
    email: facts.email,
    address: {
      '@type': 'PostalAddress',
      addressLocality: facts.addressLocality,
      addressRegion: facts.addressRegion,
      addressCountry: 'JP',
    },
    parentOrganization: { '@type': 'EducationalOrganization', name: facts.parentOrganizationName },
    inLanguage: facts.inLanguage,
  }
}

/**
 * Serialises JSON-LD for a `<script type="application/ld+json">` body. `<` is escaped so
 * a value can never close the script tag (Next.js docs: JSON-LD).
 */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
