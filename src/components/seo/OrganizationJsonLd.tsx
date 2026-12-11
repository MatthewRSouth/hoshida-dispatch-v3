import { headers } from 'next/headers'
import { getLocale, getTranslations } from 'next-intl/server'
import { env } from '@/lib/env'
import { publicEmail } from '@/lib/site'
import { organizationJsonLd, serializeJsonLd } from '@/lib/structured-data'

/**
 * `EducationalOrganization` JSON-LD for Home. Browsers don't run a data block, but it still
 * carries the CSP nonce (set by proxy.ts) so every <script> tag on the page has one.
 */
export async function OrganizationJsonLd() {
  const [meta, home, contact, locale, requestHeaders] = await Promise.all([
    getTranslations('meta'),
    getTranslations('home'),
    getTranslations('contact'),
    getLocale(),
    headers(),
  ])
  const data = organizationJsonLd({
    siteUrl: env.NEXT_PUBLIC_SITE_URL,
    name: meta('orgName'),
    alternateName: meta('orgAlternateName'),
    description: home('metaDescription'),
    telephone: contact('phone'),
    email: publicEmail,
    parentOrganizationName: meta('parentOrgName'),
    addressLocality: meta('addressLocality'),
    addressRegion: meta('addressRegion'),
    inLanguage: locale,
  })
  const nonce = requestHeaders.get('x-nonce') ?? undefined
  return <script type="application/ld+json" nonce={nonce} dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />
}
