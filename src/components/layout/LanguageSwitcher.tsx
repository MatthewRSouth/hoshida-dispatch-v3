'use client'

import { useLocale, useTranslations } from 'next-intl'
import NextLink from 'next/link'
import { useSearchParams } from 'next/navigation'
import { getPathname, usePathname } from '@/i18n/navigation'
import { routing, type Locale } from '@/i18n/routing'
import { jaOnlyRoutes } from '@/lib/site'

const labels: Record<Locale, string> = { ja: '日本語', en: 'EN' }

/**
 * Real links to the same page in the other language, query string kept.
 * Built with getPathname + next/link (not next-intl's `locale` prop, which forces
 * a "/ja" prefix that then has to redirect).
 */
export function LanguageSwitcher() {
  const t = useTranslations('header')
  const current = useLocale()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const href = search ? `${pathname}?${search}` : pathname
  const jaOnly = jaOnlyRoutes.includes(pathname)

  return (
    <div
      role="group"
      aria-label={t('langLabel')}
      className="flex rounded-full border-2 border-ink bg-white p-[3px]"
    >
      {routing.locales.map((locale) => {
        const active = locale === current
        return (
          <NextLink
            key={locale}
            href={getPathname({ href: jaOnly && locale !== 'ja' ? '/' : href, locale })}
            hrefLang={locale}
            lang={locale}
            aria-current={active ? 'true' : undefined}
            className={`flex min-h-11 items-center rounded-full px-2 text-[13px] font-bold no-underline min-[420px]:px-3 min-[420px]:text-sm ${
              active ? 'bg-blue text-white hover:text-white' : 'bg-transparent text-ink hover:text-ink'
            }`}
          >
            {labels[locale]}
          </NextLink>
        )
      })}
    </div>
  )
}
