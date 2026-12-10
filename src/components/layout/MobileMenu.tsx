'use client'

import { useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'
import { routes, trialHref, type LinkItem } from '@/lib/site'

const MENU_ID = 'mobile-menu'
/** Matches the `nav:` breakpoint (70rem = 1120px) in globals.css. */
const DESKTOP_QUERY = '(min-width: 70rem)'

const linkClass = 'border-b border-ink/15 px-1 py-3 text-[17px] font-bold text-ink no-underline hover:text-ink'

/** Menu button plus its panel. The panel drops down from the header's bottom edge. */
export function MobileMenu() {
  const t = useTranslations('header')
  const pathname = usePathname()
  const items = t.raw('nav') as LinkItem[]
  const [open, setOpen] = useState(false)
  const [lastPathname, setLastPathname] = useState(pathname)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // Close after any navigation (menu link or language switch).
  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    const media = window.matchMedia(DESKTOP_QUERY)
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    media.addEventListener('change', onChange)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      media.removeEventListener('change', onChange)
    }
  }, [open])

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={open ? MENU_ID : undefined}
        aria-label={t('menu')}
        className="flex size-[46px] cursor-pointer items-center justify-center rounded-[14px] border-2 border-ink bg-white p-0 nav:hidden"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          className="stroke-ink"
          strokeWidth="2.5"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      {open ? (
        <nav
          id={MENU_ID}
          aria-label={t('navLabel')}
          className="absolute inset-x-0 top-full z-50 flex flex-col border-t-2 border-sun-deep bg-cream px-5 pt-2 pb-4"
        >
          <Link href={routes.home} className={linkClass} onClick={() => setOpen(false)}>
            {t('home')}
          </Link>
          {items.map((item) => (
            <Link
              key={item.key}
              href={routes[item.key]}
              aria-current={pathname === routes[item.key] ? 'page' : undefined}
              className={linkClass}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={trialHref}
            className="mt-3 rounded-full bg-coral px-[18px] py-3 text-center font-bold text-ink no-underline shadow-pop-sm hover:text-ink"
            onClick={() => setOpen(false)}
          >
            {t('cta')}
          </Link>
        </nav>
      ) : null}
    </>
  )
}
