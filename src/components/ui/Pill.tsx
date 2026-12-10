import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'

export type PillTone = 'blue' | 'peach' | 'sun' | 'mist' | 'white'
export type PillSize = 'sm' | 'md'

const tones: Record<PillTone, string> = {
  blue: 'bg-blue text-white',
  peach: 'bg-peach text-ink',
  sun: 'bg-sun text-ink',
  mist: 'bg-mist text-ink',
  white: 'bg-white text-ink',
}

const sizes: Record<PillSize, string> = {
  sm: 'text-[13px] px-3.5 py-0.5',
  md: 'text-sm px-4 py-[5px]',
}

interface PillProps {
  tone?: PillTone
  size?: PillSize
  className?: string
  children: ReactNode
}

/** Small rounded label (season, month, 導入園, ねらい). */
export function Pill({ tone = 'sun', size = 'sm', className, children }: PillProps) {
  return (
    <span className={cx('inline-block rounded-full font-bold', tones[tone], sizes[size], className)}>
      {children}
    </span>
  )
}
