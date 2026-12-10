import { Photo, type PhotoTone } from '@/components/ui/Photo'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Link } from '@/i18n/navigation'
import { routes, type RouteKey } from '@/lib/site'
import { MoreLinkArrow } from './more-link'

export const HOME_PAGES_TITLE_ID = 'home-pages-title'

/** Shape of `home.pageCards[]` in messages (read with `t.raw`). */
export interface PageCardItem {
  key: RouteKey
  title: string
  desc: string
  p: string
}

interface PageCardsProps {
  title: string
  lead: string
  items: readonly PageCardItem[]
}

const cardBgs = ['bg-mint', 'bg-sky', 'bg-pink', 'bg-lavender'] as const
const photoTones: readonly PhotoTone[] = ['green', 'blue', 'pink', 'purple']

/** "Learn more": one card per sub-page. */
export function PageCards({ title, lead, items }: PageCardsProps) {
  return (
    <section aria-labelledby={HOME_PAGES_TITLE_ID} className="pt-[88px] pb-12">
      <div className="mx-auto max-w-[1200px] px-5">
        <SectionHeading id={HOME_PAGES_TITLE_ID} title={title} lead={lead} className="mb-9" />
        <ul className="m-0 grid list-none gap-5 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))]">
          {items.map((item, i) => (
            <li key={item.key}>
              <Link
                href={routes[item.key]}
                className={`flex h-full flex-col gap-3 rounded-card border-[3px] border-ink px-3 pt-3 pb-[22px] text-ink no-underline shadow-pop hover:text-ink ${cardBgs[i % 4]}`}
              >
                {/* The caption describes a photo that doesn't exist yet: keep it out of the link name. */}
                <div aria-hidden="true">
                  <Photo aspect="16/10" radius="18" tone={photoTones[i % 4]} caption={item.p} />
                </div>
                <span className="px-2 text-[21px] font-bold">
                  {item.title}<MoreLinkArrow />
                </span>
                <span className="px-2 text-[15px]">{item.desc}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
