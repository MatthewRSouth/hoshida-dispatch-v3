import { Photo } from '@/components/ui/Photo'
import { telHref } from '@/lib/site'

interface ContactAsideProps {
  phoneLabel: string
  /** Visible number. */
  phone: string
  /** Digits for the `tel:` link; a `[placeholder]` renders a plain card. */
  phoneTel: string
  phoneHours: string
  nextTitle: string
  nextTitleId: string
  next: readonly string[]
  sidePhoto: string
}

// Step circle colours, in the design's order (cycled with `i % 3`).
const stepColours = ['bg-sun', 'bg-step-sky', 'bg-step-mint'] as const

const phoneCardClass =
  'block rounded-card border-[3px] border-ink bg-white px-6 py-[22px] text-ink no-underline shadow-pop hover:text-ink'

/** Tap-to-call card, "what happens next" steps and the side photo. */
export function ContactAside({
  phoneLabel,
  phone,
  phoneTel,
  phoneHours,
  nextTitle,
  nextTitleId,
  next,
  sidePhoto,
}: ContactAsideProps) {
  const tel = telHref(phoneTel)
  const phoneContent = (
    <>
      <span className="block text-[14px] font-bold text-ink-soft">{phoneLabel}</span>
      <span className="mt-0.5 block text-[28px] font-bold">{phone}</span>
      <span className="mt-0.5 block text-[14px]">{phoneHours}</span>
    </>
  )

  return (
    <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-[18px]">
      {tel ? (
        <a href={tel} className={phoneCardClass}>
          {phoneContent}
        </a>
      ) : (
        <div className={phoneCardClass}>{phoneContent}</div>
      )}
      <div className="rounded-card bg-white px-6 py-[22px]">
        <h2 id={nextTitleId} className="mb-3 text-[19px] leading-[1.75] font-bold">
          {nextTitle}
        </h2>
        <ol className="flex flex-col gap-2.5">
          {next.map((step, i) => (
            <li key={step} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className={`flex size-8 flex-none items-center justify-center rounded-full font-bold ${stepColours[i % stepColours.length]}`}
              >
                {i + 1}
              </span>
              <span className="text-[15px]">{step}</span>
            </li>
          ))}
        </ol>
      </div>
      <Photo caption={sidePhoto} tone="green" aspect="4/3" radius="28" />
    </aside>
  )
}
