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
} as const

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
  align?: 'center' | 'start'
  headingLevel?: 'h1' | 'h2'
  className?: string
}

/** Eyebrow + heading + lead, centred (or start-aligned), max 760px wide. */
export function SectionHeading({
  title,
  id,
  eyebrow,
  eyebrowTone = 'green',
  eyebrowLang,
  lead,
  size = 'lg',
  align = 'center',
  headingLevel: Heading = 'h2',
  className,
}: SectionHeadingProps) {
  return (
    <div className={cx('max-w-[760px]', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && (
        <p lang={eyebrowLang} className={cx('mb-2 text-[14px] font-bold tracking-[0.1em]', eyebrowTones[eyebrowTone])}>
          {eyebrow}
        </p>
      )}
      <Heading id={id} className={cx('font-bold leading-[1.4]', titleSizes[size])}>
        {title}
      </Heading>
      {lead && <p className="mt-3 text-[17px] text-ink-soft">{lead}</p>}
    </div>
  )
}
