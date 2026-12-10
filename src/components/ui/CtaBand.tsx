import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'

interface CtaBandProps {
  title: string
  lead?: string
  /** One or two `<Button size="md">`: `dark` first, then `secondary`. */
  children: ReactNode
  className?: string
}

/** Coral call-to-action band with a hard shadow. */
export function CtaBand({ title, lead, children, className }: CtaBandProps) {
  return (
    <div
      className={cx(
        'flex flex-wrap items-center justify-between gap-x-9 gap-y-[18px] rounded-band border-[3px] border-ink bg-coral px-[clamp(22px,5vw,48px)] py-8 shadow-pop-lg',
        className,
      )}
    >
      <div className="min-w-0 flex-[1_1_380px]">
        <h2 className="text-[clamp(22px,2.4vw,30px)] font-bold leading-[1.45]">{title}</h2>
        {lead && <p className="mt-1.5 text-base font-bold">{lead}</p>}
      </div>
      <div className="flex flex-wrap gap-3">{children}</div>
    </div>
  )
}
