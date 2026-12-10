import { Pill } from '@/components/ui/Pill'
import { Link } from '@/i18n/navigation'
import { MoreLinkArrow, moreLinkClass } from './more-link'

interface VoiceCardProps {
  /** Where the quote comes from (always the parent school, 母体校). */
  badge: string
  quote: string
  cite: string
  more?: { label: string; href: string }
}

/** A real quote. Never edit the wording. */
export function VoiceCard({ badge, quote, cite, more }: VoiceCardProps) {
  return (
    <figure className="m-0 flex min-w-0 flex-[1.4_1_440px] flex-col gap-4 rounded-[32px] bg-white p-8">
      <Pill tone="peach" className="self-start">
        {badge}
      </Pill>
      <svg width="46" height="36" viewBox="0 0 56 44" className="fill-coral" aria-hidden="true">
        <path d="M0 44V26C0 11 8 2 22 0l3 6C15 9 12 15 12 22h11v22zM31 44V26C31 11 39 2 53 0l3 6C46 9 43 15 43 22h11v22z" />
      </svg>
      <blockquote className="m-0 text-[clamp(18px,1.8vw,22px)] leading-[1.8] font-bold">{quote}</blockquote>
      <figcaption className="font-bold">{cite}</figcaption>
      {more && (
        <Link href={more.href} className={moreLinkClass}>
          {more.label}<MoreLinkArrow />
        </Link>
      )}
    </figure>
  )
}
