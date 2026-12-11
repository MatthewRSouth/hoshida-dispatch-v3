'use client'

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { nextTabIndex } from './tabs-keys'

export type Season = 'spring' | 'summer' | 'autumn' | 'winter'
export type TabsVariant = 'pill' | 'card'

export interface TabItem {
  id: string
  label: string
  /** `card` variant: second line (e.g. the months). */
  sub?: string
  /** `card` variant: third line (e.g. the events). */
  note?: string
  /** Overrides the accessible name. It must contain all the visible text (axe label-content-name-mismatch), so leave it out when `sub`/`note` are shown. */
  ariaLabel?: string
  /** `card` variant: colours the top band and the unselected tint. */
  season?: Season
  panel: ReactNode
}

interface TabsProps {
  /** The tablist's accessible name. */
  label: string
  items: readonly TabItem[]
  variant?: TabsVariant
  defaultIndex?: number
  panelClassName?: string
}

const lists: Record<TabsVariant, string> = {
  pill: 'mb-6 flex flex-wrap justify-center gap-2.5',
  card: 'mb-[18px] grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))]',
}

const pillTab = {
  base: 'min-h-12 cursor-pointer rounded-full border-[3px] border-ink px-[22px] py-2.5 text-[16px] font-bold',
  on: 'bg-blue text-white shadow-pop-sm',
  off: 'bg-white text-ink',
}

const cardTab = {
  base: 'flex min-h-11 cursor-pointer flex-col overflow-hidden rounded-[22px] border-[3px] p-0 text-left text-ink',
  on: 'border-ink bg-white shadow-pop-md',
  off: 'border-transparent',
}

// Complete static class strings per season (Tailwind scans source text).
const seasonBand: Record<Season, string> = {
  spring: 'bg-spring',
  summer: 'bg-summer',
  autumn: 'bg-autumn',
  winter: 'bg-winter',
}
const seasonTint: Record<Season, string> = {
  spring: 'bg-spring-tint',
  summer: 'bg-summer-tint',
  autumn: 'bg-autumn-tint',
  winter: 'bg-winter-tint',
}

/** ARIA tabs: roving tabindex, arrow/Home/End keys, selection follows focus. All panels are rendered; inactive ones are `hidden`. */
export function Tabs({ label, items, variant = 'pill', defaultIndex = 0, panelClassName }: TabsProps) {
  const baseId = useId()
  const [selected, setSelected] = useState(() => Math.min(Math.max(defaultIndex, 0), items.length - 1))
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const tabId = (item: TabItem): string => `${baseId}-tab-${item.id}`
  const panelId = (item: TabItem): string => `${baseId}-panel-${item.id}`

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number): void {
    const next = nextTabIndex(index, items.length, event.key)
    if (next === null) return
    event.preventDefault()
    setSelected(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <div>
      <div role="tablist" aria-label={label} className={lists[variant]}>
        {items.map((item, index) => {
          const isSelected = index === selected
          const season = item.season ?? 'spring'
          return (
            <button
              key={item.id}
              ref={(node) => {
                tabRefs.current[index] = node
              }}
              type="button"
              role="tab"
              id={tabId(item)}
              aria-label={item.ariaLabel}
              aria-selected={isSelected}
              aria-controls={panelId(item)}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setSelected(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={
                variant === 'pill'
                  ? cx(pillTab.base, isSelected ? pillTab.on : pillTab.off)
                  : cx(cardTab.base, isSelected ? cardTab.on : cx(cardTab.off, seasonTint[season]))
              }
            >
              {variant === 'pill' ? (
                item.label
              ) : (
                <>
                  <span className={cx('block h-3 w-full', seasonBand[season])} />
                  <span className="flex flex-col px-4 pt-2.5 pb-3.5 leading-[1.35]">
                    <span className="text-[22px] font-bold">{item.label}</span>
                    {item.sub && <span className="text-[14px] font-bold">{item.sub}</span>}
                    {item.note && <span className="mt-0.5 text-[13px] font-bold text-ink-muted">{item.note}</span>}
                  </span>
                </>
              )}
            </button>
          )
        })}
      </div>
      {items.map((item, index) => (
        <div
          key={item.id}
          role="tabpanel"
          id={panelId(item)}
          aria-labelledby={tabId(item)}
          tabIndex={0}
          hidden={index !== selected}
          className={panelClassName}
        >
          {item.panel}
        </div>
      ))}
    </div>
  )
}
