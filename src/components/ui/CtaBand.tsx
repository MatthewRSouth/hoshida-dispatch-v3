import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'

type CtaBandSize = 'md' | 'lg'

// `md` is the default band; `lg` is the larger one on the home page (Main.dc.html).
const sizes: Record<CtaBandSize, { band: string; text: string; title: string }> = {
  md: {
    band: 'px-[clamp(22px,5vw,48px)] py-8',
    text: 'flex-[1_1_380px]',
    title: 'text-[clamp(22px,2.4vw,30px)]',
  },
  lg: {
    band: 'px-[clamp(22px,5vw,52px)] py-9',
    text: 'flex-[1_1_400px]',
    title: 'text-[clamp(22px,2.6vw,32px)]',
  },
}

interface CtaBandProps {
  title: string
  /** Applied to the heading, e.g. for the surrounding section's `aria-labelledby`. */
  titleId?: string
  size?: CtaBandSize
  lead?: string
  /** One or two `<Button size="md">`: `dark` first, then `secondary`. */
  children: ReactNode
  className?: string
}

/** Coral call-to-action band with a hard shadow. */
export function CtaBand({ title, titleId, size = 'md', lead, children, className }: CtaBandProps) {
  const look = sizes[size]
  return (
    <div
      className={cx(
        'flex flex-wrap items-center justify-between gap-x-9 gap-y-[18px] rounded-band border-[3px] border-ink bg-coral shadow-pop-lg',
        look.band,
        className,
      )}
    >
      <div className={cx('min-w-0', look.text)}>
        <h2 id={titleId} className={cx('font-bold leading-[1.45]', look.title)}>{title}</h2>
        {lead && <p className="mt-1.5 text-[16px] font-bold">{lead}</p>}
      </div>
      <div className="flex flex-wrap gap-3">{children}</div>
    </div>
  )
}
