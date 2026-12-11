import { SectionHeading } from '@/components/ui/SectionHeading'
import { Link } from '@/i18n/navigation'

export const STEPS_TITLE_ID = 'how-steps-title'

/** Shape of `how.steps[]` in messages (read with `t.raw`). */
export interface HowStep {
  t: string
  d: string
  points: string[]
}

interface HowStepsProps {
  title: string
  lead: string
  items: readonly HowStep[]
  ctaLabel: string
  ctaHref: string
}

// Number colours: complete static class strings, indexed `i % 3`.
const numberColors = ['text-red', 'text-blue', 'text-green'] as const

// The design's bordered coral CTA (3px border + 5px shadow, 15/28 padding): not one of Button's sizes.
const ctaClass =
  'inline-flex min-h-11 items-center justify-center rounded-full border-[3px] border-ink bg-coral px-7 py-[15px] text-[18px] font-bold text-ink no-underline shadow-pop-md hover:text-ink'

/** "Three steps to get started": numbered cards, then the trial CTA. */
export function HowSteps({ title, lead, items, ctaLabel, ctaHref }: HowStepsProps) {
  return (
    <section aria-labelledby={STEPS_TITLE_ID} className="py-20">
      <div className="mx-auto max-w-[1120px] px-5">
        <SectionHeading id={STEPS_TITLE_ID} title={title} lead={lead} size="md" leading="body" className="mb-8" />
        <ol className="m-0 flex list-none flex-col gap-[18px] p-0">
          {items.map((step, i) => (
            <li
              key={`${i}-${step.t}`}
              className="flex flex-wrap gap-x-7 gap-y-3.5 rounded-[30px] border-[3px] border-ink bg-white px-7 py-[26px] shadow-pop"
            >
              {/* The <ol> already numbers the steps for screen readers. */}
              <span aria-hidden="true" className={`flex-none text-[52px] leading-none font-bold ${numberColors[i % 3]}`}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="min-w-0 flex-[1_1_320px]">
                <h3 className="mb-1.5 text-[22px] font-bold">{step.t}</h3>
                <p className="mb-2.5 text-[16px]">{step.d}</p>
                <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-[15px]">
                  {step.points.map((point, j) => (
                    <li key={`${j}-${point}`}>{point}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-7 flex justify-center">
          <Link href={ctaHref} className={ctaClass}>
            {ctaLabel}
          </Link>
        </div>
      </div>
    </section>
  )
}
