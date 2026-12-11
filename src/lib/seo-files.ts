import type { MetadataRoute } from 'next'
import { routing } from '@/i18n/routing'
import { localeAlternates } from '@/lib/metadata'
import { routes } from '@/lib/site'

/** Paths no crawler should index: Parent Hub (partner 園 data) and the dev-only kitchen sink. */
export const disallowedPaths = ['/parent-hub', '/kitchen-sink', '/en/kitchen-sink', '/api/'] as const

const absolute = (path: string, siteUrl: string): string => new URL(path, siteUrl).href

/** Every public page in every locale, each with its hreflang alternates. Parent Hub and kitchen sink are left out. */
export function buildSitemap(siteUrl: string): MetadataRoute.Sitemap {
  return Object.values(routes).flatMap((path) =>
    routing.locales.map((locale) => {
      const { canonical, languages } = localeAlternates(path, locale)
      return {
        url: absolute(canonical, siteUrl),
        alternates: {
          languages: Object.fromEntries(
            Object.entries(languages).map(([lang, href]) => [lang, absolute(href, siteUrl)]),
          ),
        },
      }
    }),
  )
}

export function buildRobots(siteUrl: string): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: [...disallowedPaths] },
    sitemap: absolute('/sitemap.xml', siteUrl),
  }
}
