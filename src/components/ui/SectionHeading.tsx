import { cx } from '@/lib/cx'

export type EyebrowTone = 'green' | 'blue-deep' | 'rose' | 'brown' | 'purple' | 'red'

export const eyebrowTones: Record<EyebrowTone, string> = {
  green: 'text-green',
  'blue-deep': 'text-blue-deep',
  rose: 'text-rose',
  brown: 'text-brown',
  purple: 'text-purple',
  red: 'text-red',
}

const titleSizes = {
  lg: 'text-[clamp(26px,3.2vw,40px)]',
  md: 'text-[clamp(26px,3vw,38px)]',
  sm: 'text-[clamp(24px,2.8vw,34px)]',
} as const

// Some design headings set line-height 1.4, others inherit the page's 1.75.
const leadings = { snug: 'leading-[1.4]', body: 'leading-[1.75]' } as const
const leadTones = { soft: 'text-ink-soft', ink: 'text-ink' } as const
const widths = { md: 'max-w-[760px]', lg: 'max-w-[820px]', none: 'max-w-none' } as const

interface SectionHeadingProps {
  title: string
  /** Applied to the heading element, e.g. for `aria-labelledby`. */
  id?: string
  eyebrow?: string
  eyebrowTone?: EyebrowTone
  /** Set to `en` when an English eyebrow appears on a Japanese page. */
  eyebrowLang?: string
  lead?: string
  size?: keyof typeof titleSizes
  /** Heading line-height: `snug` (1.4, default) or `body` (the inherited 1.75). */
  leading?: keyof typeof leadings
  /** Lead colour: `soft` (default) or `ink`. */
  leadTone?: keyof typeof leadTones
  /** Max width: `md` 760px (default), `lg` 820px, or `none` (fills its column). */
  width?: keyof typeof widths
  align?: 'center' | 'start'
  headingLevel?: 'h1' | 'h2'
  className?: string
}

/** Eyebrow + heading + lead, centred (or start-aligned), max 760px wide (820px with `width="lg"`). */
export function SectionHeading({
  title,
  id,
  eyebrow,
  eyebrowTone = 'green',
  eyebrowLang,
  lead,
  size = 'lg',
  leading = 'snug',
  leadTone = 'soft',
  width = 'md',
  align = 'center',
  headingLevel: Heading = 'h2',
  className,
}: SectionHeadingProps) {
  return (
    <div className={cx(widths[width], align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && (
        <p lang={eyebrowLang} className={cx('mb-2 text-[14px] font-bold tracking-[0.1em]', eyebrowTones[eyebrowTone])}>
          {eyebrow}
        </p>
      )}
      <Heading id={id} className={cx('font-bold', leadings[leading], titleSizes[size])}>
        {title}
      </Heading>
      {lead && <p className={cx('mt-3 text-[17px]', leadTones[leadTone])}>{lead}</p>}
    </div>
  )
}
