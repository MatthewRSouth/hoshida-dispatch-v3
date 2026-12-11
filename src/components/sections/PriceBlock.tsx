import type { ReactNode } from 'react'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Link } from '@/i18n/navigation'

export const PRICE_TITLE_ID = 'how-price-title'

interface PriceBlockProps {
  eyebrow: string
  title: string
  lead: string
  factorsLabel: string
  factors: readonly string[]
  big: string
  note: string
  buttonLabel: string
  buttonHref: string
  includedLabel: string
  included: readonly string[]
  /** The contract basics, below the price box. */
  children?: ReactNode
}

// The design's smaller coral button (16px, 13/24 padding, 5px shadow): not one of Button's sizes.
const buttonClass =
  'inline-flex min-h-11 items-center justify-center self-start rounded-full bg-coral px-6 py-[13px] text-[16px] font-bold text-ink no-underline shadow-pop-md hover:text-ink'

function Tick() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="flex-none text-rose"
    >
      <path d="M5 12l5 5 9-10" />
    </svg>
  )
}

/** "Pricing": what the price depends on, the pricing CTA and what is included. No prices are published. */
export function PriceBlock({
  eyebrow,
  title,
  lead,
  factorsLabel,
  factors,
  big,
  note,
  buttonLabel,
  buttonHref,
  includedLabel,
  included,
  children,
}: PriceBlockProps) {
  return (
    <section id="price" aria-labelledby={PRICE_TITLE_ID} className="rounded-t-section bg-white py-[84px]">
      <div className="mx-auto max-w-[1200px] px-5">
        <SectionHeading
          id={PRICE_TITLE_ID}
          eyebrow={eyebrow}
          eyebrowTone="rose"
          eyebrowLang="en"
          title={title}
          lead={lead}
          size="md"
          leading="body"
          className="mb-8"
        />
        <div className="flex flex-wrap items-stretch gap-x-[52px] gap-y-7 rounded-band bg-pink px-[clamp(20px,5vw,52px)] py-9">
          <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-3 rounded-[30px] border-[3px] border-ink bg-white p-7">
            <p className="font-bold">{factorsLabel}</p>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {factors.map((factor, i) => (
                <li key={`${i}-${factor}`} className="flex items-center gap-2.5 font-bold">
                  <span aria-hidden="true" className="size-2.5 flex-none rounded-full bg-rose" />
                  {factor}
                </li>
              ))}
            </ul>
            <p className="mt-1.5 text-[clamp(20px,2.2vw,26px)] leading-[1.45] font-bold text-rose">{big}</p>
            <p className="text-[14px] text-ink-soft">{note}</p>
            <Link href={buttonHref} className={buttonClass}>
              {buttonLabel}
            </Link>
          </div>
          <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-2.5">
            <p className="font-bold">{includedLabel}</p>
            <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
              {included.map((item, i) => (
                <li key={`${i}-${item}`} className="flex items-center gap-3 rounded-[18px] bg-white px-[18px] py-3 font-bold">
                  <Tick />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        {children}
      </div>
    </section>
  )
}
