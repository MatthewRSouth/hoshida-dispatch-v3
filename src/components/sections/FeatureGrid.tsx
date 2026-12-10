import { Photo, type PhotoTone } from '@/components/ui/Photo'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Link } from '@/i18n/navigation'
import { routes, type RouteKey } from '@/lib/site'
import { MoreLinkArrow, moreLinkClass } from './more-link'

export const HOME_FEATURES_TITLE_ID = 'home-features-title'

/** Shape of `home.features[]` in messages (read with `t.raw`). */
export interface FeatureItem {
  key: RouteKey
  t: string
  d: string
  p: string
  more: string
}

interface FeatureGridProps {
  title: string
  lead: string
  items: readonly FeatureItem[]
}

// Per-card colours: complete static class strings, indexed `i % 4`.
const cardBgs = ['bg-peach', 'bg-sky', 'bg-mint', 'bg-lavender'] as const
const dotBgs = ['bg-coral', 'bg-dot-sky', 'bg-dot-mint', 'bg-dot-lilac'] as const
const photoTones: readonly PhotoTone[] = ['pink', 'blue', 'green', 'purple']

/** The four features: numbered cards with a photo and a "more" link. */
export function FeatureGrid({ title, lead, items }: FeatureGridProps) {
  return (
    <section id="features" aria-labelledby={HOME_FEATURES_TITLE_ID} className="pt-12 pb-20">
      <div className="mx-auto max-w-[1200px] px-5">
        <SectionHeading id={HOME_FEATURES_TITLE_ID} title={title} lead={lead} className="mb-10" />
        <ul className="m-0 grid list-none gap-[22px] p-0 [grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr))]">
          {items.map((item, i) => (
            <li key={item.t} className={`flex flex-col rounded-card px-3.5 pt-3.5 pb-6 ${cardBgs[i % 4]}`}>
              <Photo aspect="4/3" radius="20" tone={photoTones[i % 4]} caption={item.p} />
              <div className="flex flex-1 flex-col px-2.5">
                <span
                  aria-hidden="true"
                  className={`mt-3.5 inline-flex size-[42px] items-center justify-center rounded-full text-[18px] font-bold ${dotBgs[i % 4]}`}
                >
                  {i + 1}
                </span>
                <h3 className="mt-2 mb-1.5 text-[20px] leading-[1.45] font-bold">{item.t}</h3>
                <p className="mb-3.5 flex-1 text-[15px]">{item.d}</p>
                <Link href={routes[item.key]} className={moreLinkClass}>
                  {item.more}<MoreLinkArrow />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
