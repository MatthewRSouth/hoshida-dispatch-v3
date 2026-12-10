import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { routes, trialHref, type LinkItem } from '@/lib/site'

interface CompanyRow {
  k: string
  v: string
}

export function Footer() {
  const t = useTranslations('footer')
  const links = t.raw('links') as LinkItem[]
  const company = t.raw('company') as CompanyRow[]

  return (
    <footer className="bg-ink px-5 pt-[52px] pb-8 text-sm leading-[1.7] text-white/90">
      <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-x-12 gap-y-8">
        <div className="flex flex-col gap-2.5">
          <span className="text-xl font-bold text-white">Hoshida Dispatch</span>
          <p className="m-0">{t('about')}</p>
          <Link
            href={trialHref}
            className="mt-1.5 self-start rounded-full bg-coral px-[18px] py-2.5 font-bold text-ink no-underline hover:text-ink"
          >
            {t('cta')}
          </Link>
        </div>

        <nav aria-label={t('siteLabel')} className="flex flex-col gap-1.5">
          <span className="text-base font-bold text-white">{t('siteLabel')}</span>
          {links.map((link) => (
            <Link key={link.key} href={routes[link.key]} className="py-0.5 text-sun hover:text-sun">
              {link.label}
            </Link>
          ))}
        </nav>

        <div>
          <span className="mb-1.5 block text-base font-bold text-white">{t('coTitle')}</span>
          <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-3.5 gap-y-1">
            {company.map((row) => (
              <div key={row.k} className="contents">
                <dt className="font-bold">{row.k}</dt>
                <dd className="m-0">{row.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <p className="mx-auto mt-8 max-w-[1200px] border-t border-white/15 pt-5 text-center">
        © Hoshida Dispatch（星田ディスパッチ）
      </p>
    </footer>
  )
}
