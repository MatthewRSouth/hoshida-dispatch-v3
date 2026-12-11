/** Route keys match the `key` fields in messages (`header.nav`, `footer.links`). */
export type RouteKey = 'home' | 'teachers' | 'curriculum' | 'how' | 'faq' | 'contact'

export const routes = {
  home: '/',
  teachers: '/teachers',
  curriculum: '/curriculum',
  how: '/how-it-works',
  faq: '/faq',
  contact: '/contact',
} as const satisfies Record<RouteKey, string>

/** Routes that exist only in Japanese. The language switcher sends the other locale to its home page. */
export const jaOnlyRoutes: readonly string[] = ['/parent-hub']

/** Every "free trial lesson" CTA points here. next-intl adds the /en prefix. */
export const trialHref = '/contact?type=trial'

/** Every "request a brochure" CTA points here. */
export const brochureHref = '/contact?type=brochure'

/** Every "ask about pricing" CTA points here. */
export const pricingHref = '/contact?type=pricing'

/** General "contact form" links (FAQ) preselect the その他 / Other inquiry type. */
export const contactOtherHref = '/contact?type=other'

/**
 * Builds a `tel:` link, or returns null while the number is still a
 * `[placeholder]` (so the UI can fall back instead of linking to a dead number).
 */
export function telHref(phone: string): string | null {
  if (/[^\d+\-\s()]/.test(phone)) return null
  const digits = phone.replace(/[^\d+]/g, '')
  return digits.replace(/\D/g, '').length >= 6 ? `tel:${digits}` : null
}

/** Shape of `header.nav[]` and `footer.links[]` in messages (read with `t.raw`). */
export interface LinkItem {
  key: RouteKey
  label: string
}

/** Public contact address (on the old site's footer; also in security.txt and the Home JSON-LD). */
export const publicEmail = 'contact@hoshidadispatch.com'
