import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { getLocale, getTranslations } from 'next-intl/server'
import { routing } from '@/i18n/routing'
import { pageMetadata } from '@/lib/metadata'
import { routes, type RouteKey } from '@/lib/site'

/** Message namespace of each public page; each holds `metaTitle` and `metaDescription`. */
const namespaces = {
  home: 'home',
  teachers: 'teachers',
  curriculum: 'curriculum',
  how: 'how',
  faq: 'faq',
  contact: 'contact',
} as const satisfies Record<RouteKey, string>

/** `generateMetadata` body shared by the six public pages. */
export async function publicPageMetadata(route: RouteKey): Promise<Metadata> {
  const [t, meta, locale] = await Promise.all([
    getTranslations(namespaces[route]),
    getTranslations('meta'),
    getLocale(),
  ])
  const title = t('metaTitle')
  const description = t('metaDescription')
  // The [locale] layout already 404s an unknown locale; this only narrows the type.
  if (!hasLocale(routing.locales, locale)) return { title, description }
  return pageMetadata({
    path: routes[route],
    locale,
    title,
    description,
    siteName: meta('siteName'),
    imageAlt: meta('ogAlt'),
  })
}
