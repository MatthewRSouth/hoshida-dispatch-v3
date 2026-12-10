import { cx } from '@/lib/cx'

export interface Fact {
  k: string
  v: string
}

type FactsVariant = 'panel' | 'tiles'

const lists: Record<FactsVariant, string> = {
  panel:
    'm-0 grid gap-2 rounded-card border-[3px] border-ink bg-white p-2 shadow-pop [grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr))]',
  tiles: 'm-0 grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))]',
}

const tiles: Record<FactsVariant, string> = {
  panel: 'rounded-[20px] bg-cream px-[18px] py-3',
  tiles: 'rounded-[20px] border-2 border-sand bg-white px-[18px] py-3.5',
}

const values: Record<FactsVariant, string> = {
  panel: 'text-[17px] leading-[1.45]',
  tiles: 'text-base leading-normal',
}

interface FactsStripProps {
  items: readonly Fact[]
  variant?: FactsVariant
  className?: string
}

/** Label/value tiles as a `<dl>`: `panel` is the white home strip, `tiles` the standalone trust tiles. */
export function FactsStrip({ items, variant = 'panel', className }: FactsStripProps) {
  return (
    <dl className={cx(lists[variant], className)}>
      {items.map((fact) => (
        <div key={fact.k} className={tiles[variant]}>
          <dt className="text-[13px] font-bold text-ink-soft">{fact.k}</dt>
          <dd className={cx('mt-0.5 ml-0 font-bold', values[variant])}>{fact.v}</dd>
        </div>
      ))}
    </dl>
  )
}
