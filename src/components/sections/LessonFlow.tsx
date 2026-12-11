import { SectionHeading } from '@/components/ui/SectionHeading'

export const FLOW_TITLE_ID = 'curriculum-flow-title'

/** Shape of `curriculum.flow[]` in messages (read with `t.raw`). */
export interface FlowStep {
  /** English step name. */
  t: string
  /** Short description in the page language. */
  d: string
  why: string
}

interface LessonFlowProps {
  title: string
  lead: string
  items: readonly FlowStep[]
}

// Dot colours: complete static class strings, indexed `i % 6`.
const dotBgs = ['bg-sun', 'bg-step-peach', 'bg-step-sky', 'bg-step-mint', 'bg-step-lilac', 'bg-step-pink'] as const

/** "A lesson step by step": numbered steps with the reason for each. */
export function LessonFlow({ title, lead, items }: LessonFlowProps) {
  return (
    <section aria-labelledby={FLOW_TITLE_ID} className="py-[84px]">
      <div className="mx-auto max-w-[1120px] px-5">
        <SectionHeading id={FLOW_TITLE_ID} title={title} lead={lead} size="md" leading="body" className="mb-8" />
        <ol className="m-0 grid list-none gap-3.5 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))]">
          {items.map((step, i) => (
            <li key={`${i}-${step.t}`} className="flex items-start gap-4 rounded-[24px] bg-white px-[22px] py-5">
              <span
                aria-hidden="true"
                className={`flex size-11 flex-none items-center justify-center rounded-full text-[19px] font-bold ${dotBgs[i % 6]}`}
              >
                {i + 1}
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <h3 className="text-[18px] font-bold">
                  <span lang="en">{step.t}</span> <span className="text-[14px] text-ink-soft">{step.d}</span>
                </h3>
                <p className="text-[15px]">{step.why}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
