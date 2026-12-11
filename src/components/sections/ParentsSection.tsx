import type { ReactNode } from 'react'
import { SectionHeading } from '@/components/ui/SectionHeading'

export const PARENTS_TITLE_ID = 'curriculum-parents-title'

/** Shape of `curriculum.parentItems[]` in messages (read with `t.raw`). */
export interface ParentItem {
  t: string
  d: string
}

interface ParentsSectionProps {
  title: string
  lead: string
  items: readonly ParentItem[]
  /** The newsletter sample beside the text. */
  children: ReactNode
}

/** "English parents can see": three items and a sample newsletter. */
export function ParentsSection({ title, lead, items, children }: ParentsSectionProps) {
  return (
    <section aria-labelledby={PARENTS_TITLE_ID} className="bg-pink py-[84px]">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-12 gap-y-8 px-5">
        <div className="min-w-0 flex-[1_1_420px]">
          <SectionHeading
            id={PARENTS_TITLE_ID}
            title={title}
            lead={lead}
            leadTone="ink"
            size="md"
            align="start"
            width="none"
            className="mb-5"
          />
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {items.map((item, i) => (
              <li key={`${i}-${item.t}`} className="rounded-[20px] bg-white px-[18px] py-4">
                <h3 className="mb-1 text-[18px] font-bold">{item.t}</h3>
                <p className="text-[15px]">{item.d}</p>
              </li>
            ))}
          </ul>
        </div>
        {children}
      </div>
    </section>
  )
}
