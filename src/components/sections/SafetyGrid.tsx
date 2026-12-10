import { SectionHeading } from '@/components/ui/SectionHeading'

export const SAFETY_GRID_TITLE_ID = 'teachers-safety-title'

/** Shape of `teachers.safety[]` in messages (read with `t.raw`). */
export interface SafetyItem {
  t: string
  d: string
}

interface SafetyGridProps {
  title: string
  lead: string
  items: readonly SafetyItem[]
}

/** "Our safety commitments": six white cards with a green tick. */
export function SafetyGrid({ title, lead, items }: SafetyGridProps) {
  return (
    <section aria-labelledby={SAFETY_GRID_TITLE_ID} className="bg-mint py-[84px]">
      <div className="mx-auto max-w-[1200px] px-5">
        <SectionHeading
          id={SAFETY_GRID_TITLE_ID}
          title={title}
          lead={lead}
          size="md"
          leading="body"
          leadTone="ink"
          className="mb-9"
        />
        <ul className="m-0 grid list-none gap-[18px] p-0 [grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))]">
          {items.map((item, i) => (
            <li key={`${i}-${item.t}`} className="flex">
              <article className="flex w-full flex-col gap-2 rounded-[26px] bg-white px-6 pt-6 pb-[26px]">
                <div className="flex items-center gap-2.5">
                  <svg
                    aria-hidden="true"
                    className="flex-none stroke-green"
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12l5 5 9-10" />
                  </svg>
                  <h3 className="text-[19px] font-bold">{item.t}</h3>
                </div>
                <p className="text-[16px]">{item.d}</p>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
