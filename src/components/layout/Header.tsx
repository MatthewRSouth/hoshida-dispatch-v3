import { useTranslations } from 'next-intl'
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher'
import { MobileMenu } from '@/components/layout/MobileMenu'
import { NavLinks } from '@/components/layout/NavLinks'
import { Link } from '@/i18n/navigation'
import { trialHref } from '@/lib/site'

export function Header() {
  const t = useTranslations('header')

  return (
    <header className="relative border-b-[3px] border-dashed border-sun-deep bg-cream/97 leading-[1.6] text-ink">
      <div className="mx-auto flex max-w-[1240px] items-center gap-x-3 gap-y-3 px-3 py-2 min-[420px]:px-5 min-[420px]:py-2.5 nav:gap-x-[22px]">
        <Link
          href="/"
          className="flex min-w-0 flex-[0_1_auto] items-center gap-2.5 text-ink no-underline hover:text-ink"
        >
          <span className="flex size-[34px] flex-none items-center justify-center rounded-full bg-coral min-[420px]:size-[42px]">
            <svg width="22" height="22" viewBox="0 0 24 24" className="fill-cream" aria-hidden="true">
              <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.8-6.2 3.8 1.6-7L2 9.2l7.1-.6z" />
            </svg>
          </span>
          <span className="flex min-w-0 flex-col leading-[1.2]">
            <span className="overflow-hidden text-sm font-bold text-ellipsis whitespace-nowrap min-[420px]:text-lg">
              Hoshida Dispatch
            </span>
            <span className="hidden text-xs text-ink-soft nav:block">{t('brandSub')}</span>
          </span>
        </Link>

        <NavLinks />

        <div className="ml-auto flex flex-none items-center gap-2.5">
          <LanguageSwitcher />
          <Link
            href={trialHref}
            className="hidden rounded-full bg-coral px-[18px] py-2.5 font-bold whitespace-nowrap text-ink no-underline shadow-pop-sm hover:text-ink nav:block"
          >
            {t('cta')}
          </Link>
          <MobileMenu />
        </div>
      </div>
    </header>
  )
}
