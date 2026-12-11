import { Photo, type PhotoTone } from '@/components/ui/Photo'
import { SectionHeading } from '@/components/ui/SectionHeading'

export const APPROACH_TITLE_ID = 'curriculum-approach-title'

/** Shape of `curriculum.pillars[]` in messages (read with `t.raw`). */
export interface PillarItem {
  t: string
  d: string
  /** Photo caption. */
  p: string
}

interface CurriculumApproachProps {
  title: string
  lead: string
  items: readonly PillarItem[]
  note: string
}

// Per-card colours: complete static class strings, indexed `i % 4`.
const cardBgs = ['bg-peach', 'bg-mint', 'bg-sky', 'bg-lavender'] as const
const photoTones: readonly PhotoTone[] = ['pink', 'green', 'blue', 'purple']

/** "How we teach": four activity cards and a note. */
export function CurriculumApproach({ title, lead, items, note }: CurriculumApproachProps) {
  return (
    <section aria-labelledby={APPROACH_TITLE_ID} className="pt-20 pb-16">
      <div className="mx-auto max-w-[1200px] px-5">
        <SectionHeading id={APPROACH_TITLE_ID} title={title} lead={lead} size="md" leading="body" className="mb-9" />
        <ul className="m-0 grid list-none gap-5 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr))]">
          {items.map((item, i) => (
            <li key={`${i}-${item.t}`} className="flex">
              <article className={`flex w-full flex-col gap-2.5 rounded-card px-3.5 pt-3.5 pb-6 ${cardBgs[i % 4]}`}>
                <Photo aspect="4/3" radius="20" tone={photoTones[i % 4]} caption={item.p} />
                <h3 className="px-2 text-[20px] font-bold">{item.t}</h3>
                <p className="px-2 text-[15px]">{item.d}</p>
              </article>
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-6 max-w-[760px] rounded-[20px] bg-white px-5 py-3.5 text-center text-[16px]">{note}</p>
      </div>
    </section>
  )
}
