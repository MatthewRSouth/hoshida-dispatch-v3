import { Link } from '@/i18n/navigation'
import { telHref } from '@/lib/site'

interface FaqMoreProps {
  title: string
  titleId: string
  lead: string
  /** Visible phone label, e.g. `電話：070-…`. */
  phoneLabel: string
  /** Digits for the `tel:` link; a `[placeholder]` renders the label as plain text. */
  phoneTel: string
  contactLabel: string
  contactHref: string
}

const pillBase = 'inline-flex min-h-11 items-center rounded-full font-bold text-ink no-underline hover:text-ink'

/** "Still have a question?" box: call or go to the contact form. */
export function FaqMore({ title, titleId, lead, phoneLabel, phoneTel, contactLabel, contactHref }: FaqMoreProps) {
  const tel = telHref(phoneTel)

  return (
    <div className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-[32px] border-[3px] border-ink bg-white px-[clamp(20px,4vw,40px)] py-7 shadow-pop">
      <div className="min-w-0 flex-[1_1_340px]">
        <h2 id={titleId} className="text-[22px] leading-[1.75] font-bold">
          {title}
        </h2>
        <p className="mt-1.5 text-[16px]">{lead}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        {tel ? (
          <a href={tel} className={`${pillBase} border-[3px] border-ink bg-white px-5 py-3`}>
            {phoneLabel}
          </a>
        ) : (
          <span className="inline-flex min-h-11 items-center font-bold">{phoneLabel}</span>
        )}
        <Link href={contactHref} className={`${pillBase} bg-coral px-[22px] py-3.5 shadow-pop-sm`}>
          {contactLabel}
        </Link>
      </div>
    </div>
  )
}
