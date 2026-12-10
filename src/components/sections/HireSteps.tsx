import { SectionHeading } from '@/components/ui/SectionHeading'

export const HIRE_STEPS_TITLE_ID = 'teachers-hire-title'

/** Shape of `teachers.hire[]` in messages (read with `t.raw`). */
export interface HireStepItem {
  t: string
  d: string
}

interface HireStepsProps {
  title: string
  lead: string
  items: readonly HireStepItem[]
}

// Dot colours: complete static class strings, indexed `i % 5`.
const dotBgs = ['bg-sun', 'bg-step-peach', 'bg-step-sky', 'bg-step-mint', 'bg-step-lilac'] as const

/** "How we hire and train": five numbered steps. */
export function HireSteps({ title, lead, items }: HireStepsProps) {
  return (
    <section aria-labelledby={HIRE_STEPS_TITLE_ID} className="rounded-t-section bg-white py-[84px]">
      <div className="mx-auto max-w-[1120px] px-5">
        <SectionHeading id={HIRE_STEPS_TITLE_ID} title={title} lead={lead} size="md" leading="body" className="mb-9" />
        <ol className="m-0 flex list-none flex-col gap-3 p-0">
          {items.map((item, i) => (
            <li key={`${i}-${item.t}`} className="flex items-start gap-[18px] rounded-[24px] bg-cream px-[22px] py-[18px]">
              <span
                aria-hidden="true"
                className={`flex size-[46px] flex-none items-center justify-center rounded-full text-[19px] font-bold ${dotBgs[i % 5]}`}
              >
                {i + 1}
              </span>
              <div className="flex min-w-0 flex-col">
                <h3 className="text-[19px] font-bold">{item.t}</h3>
                <p className="text-[16px]">{item.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
