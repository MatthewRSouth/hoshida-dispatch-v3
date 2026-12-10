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
