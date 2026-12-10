import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { routes, telHref, trialHref } from '@/lib/site'

const callClass =
  'flex min-h-[50px] flex-none items-center justify-center gap-1.5 rounded-full border-[3px] border-ink bg-white px-4 font-bold text-ink no-underline hover:text-ink'

function PhoneIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      className="stroke-ink"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
    </svg>
  )
}

/** Fixed bottom bar shown below the `nav:` breakpoint. */
export function MobileCtaBar() {
  const t = useTranslations('footer')
  const tel = telHref(t('phoneTel'))

  return (
    <div
      role="region"
      aria-label={t('barLabel')}
      className="fixed inset-x-0 bottom-0 z-40 flex gap-2.5 border-t-[3px] border-ink bg-cream px-3 py-2.5 nav:hidden"
    >
      {tel ? (
        <a href={tel} className={callClass}>
          <PhoneIcon />
          {t('call')}
        </a>
      ) : (
        // The number is still a [placeholder]: send visitors to the contact page, not a dead tel: link.
        <Link href={routes.contact} className={callClass}>
          <PhoneIcon />
          {t('call')}
        </Link>
      )}
      <Link
        href={trialHref}
        className="flex min-h-[50px] flex-[1_1_auto] items-center justify-center rounded-full bg-coral text-base font-bold text-ink no-underline shadow-[0_3px_0_var(--color-ink)] hover:text-ink"
      >
        {t('cta')}
      </Link>
    </div>
  )
}
