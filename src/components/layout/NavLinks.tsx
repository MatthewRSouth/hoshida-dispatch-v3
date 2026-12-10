'use client'

import { useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'
import { routes, type LinkItem } from '@/lib/site'

/** Desktop navigation. Client component only to mark the current page. */
export function NavLinks() {
  const t = useTranslations('header')
  const pathname = usePathname()
  const items = t.raw('nav') as LinkItem[]

  return (
    <nav
      aria-label={t('navLabel')}
      className="hidden min-w-0 flex-[1_1_auto] gap-x-1 text-[15px] font-bold whitespace-nowrap nav:flex"
    >
      {items.map((item) => {
        const current = pathname === routes[item.key]
        return (
          <Link
            key={item.key}
            href={routes[item.key]}
            aria-current={current ? 'page' : undefined}
            className={`rounded-full px-3 py-2 text-ink no-underline hover:text-ink ${
              current ? 'bg-sun' : 'bg-transparent'
            }`}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
