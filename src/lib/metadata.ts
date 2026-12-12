import type { Metadata } from 'next'
import { routing, type Locale } from '@/i18n/routing'

export interface LocaleAlternates {
  canonical: string
  languages: Record<Locale | 'x-default', string>
}

/** Path for a locale: the default locale has no prefix, the others do. `/` in `en` is `/en`, not `/en/`. */
function localizedPath(path: string, locale: Locale): string {
  if (locale === routing.defaultLocale) return path
  return path === '/' ? `/${locale}` : `/${locale}${path}`
}

/**
 * Canonical and hreflang alternates for a page, as relative paths.
 * Next.js makes them absolute with `metadataBase` (set in the `[locale]` layout).
 */
export function localeAlternates(path: string, locale: Locale): LocaleAlternates {
  const languages = Object.fromEntries(
    routing.locales.map((l) => [l, localizedPath(path, l)]),
  ) as Record<Locale, string>
  return {
    canonical: localizedPath(path, locale),
    languages: { ...languages, 'x-default': localizedPath(path, routing.defaultLocale) },
  }
}

/** Open Graph locale codes for each site locale. */
export const ogLocales = { ja: 'ja_JP', en: 'en_US' } as const satisfies Record<Locale, string>

/** The generated share image for each locale (`src/app/[locale]/og-image/route.tsx`). */
export const ogImagePath = '/og-image'
export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const

export interface PageMetadataInput {
  path: string
  locale: Locale
  title: string
  description: string
  siteName: string
  /** Alt text of the share image. */
  imageAlt: string
}

/** Title, description, canonical + hreflang, Open Graph and Twitter card (with the share image) for a page. */
export function pageMetadata({ path, locale, title, description, siteName, imageAlt }: PageMetadataInput): Metadata {
  const alternates = localeAlternates(path, locale)
  const image = { url: localizedPath(ogImagePath, locale), ...OG_IMAGE_SIZE, alt: imageAlt, type: 'image/png' }
  return {
    title,
    description,
    alternates,
    openGraph: {
      type: 'website',
      url: alternates.canonical,
      siteName,
      title,
      description,
      locale: ogLocales[locale],
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => ogLocales[l]),
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}
