import { cx } from '@/lib/cx'

/** A key/value row in messages (`how.trial[]`, `how.contract[]`), read with `t.raw`. */
export interface InfoRow {
  k: string
  v: string
}

type InfoListSize = 'sm' | 'md'

// `sm`: the trial-lesson facts (inside a white card). `md`: the contract basics.
const sizes: Record<InfoListSize, { row: string; key: string; value: string; gap: string }> = {
  sm: {
    row: 'gap-x-4 gap-y-0.5 rounded-[16px] px-3.5 py-2.5',
    key: 'flex-[0_0_110px]',
    value: 'flex-[1_1_220px]',
    gap: 'gap-1.5',
  },
  md: {
    row: 'gap-x-5 gap-y-0.5 rounded-[18px] px-[18px] py-3.5',
    key: 'flex-[0_0_160px]',
    value: 'flex-[1_1_300px]',
    gap: 'gap-2',
  },
}

interface InfoListProps {
  rows: readonly InfoRow[]
  size?: InfoListSize
  className?: string
}

/** `<dl>` of cream rows: bold term, then its value (wraps below on narrow screens). */
export function InfoList({ rows, size = 'md', className }: InfoListProps) {
  const look = sizes[size]
  return (
    <dl className={cx('flex flex-col', look.gap, className)}>
      {rows.map((row, i) => (
        <div key={`${i}-${row.k}`} className={cx('flex flex-wrap bg-cream', look.row)}>
          <dt className={cx('font-bold', look.key)}>{row.k}</dt>
          <dd className={cx('m-0 min-w-0', look.value)}>{row.v}</dd>
        </div>
      ))}
    </dl>
  )
}
