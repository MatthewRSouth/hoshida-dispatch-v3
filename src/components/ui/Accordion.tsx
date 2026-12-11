'use client'

import { useId, useState, type ReactNode } from 'react'
import { cx } from '@/lib/cx'

export interface AccordionItem {
  id: string
  question: string
  answer: ReactNode
}

interface AccordionProps {
  items: readonly AccordionItem[]
  /** Ids open on first render. Several items can be open at once. */
  defaultOpen?: readonly string[]
  /** Heading level of each question, to fit the page's outline. */
  headingLevel?: 'h2' | 'h3' | 'h4'
}

/** Disclosure list. Panels stay in the DOM (`hidden` while closed) so `aria-controls` always resolves. */
export function Accordion({ items, defaultOpen = [], headingLevel: Heading = 'h3' }: AccordionProps) {
  const baseId = useId()
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(defaultOpen))

  function toggle(id: string): void {
    setOpen((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="flex flex-col gap-2.5">
      {items.map((item) => {
        const isOpen = open.has(item.id)
        const panelId = `${baseId}-panel-${item.id}`
        return (
          <div
            key={item.id}
            className={cx('rounded-[22px] border-[3px] bg-white', isOpen ? 'border-ink' : 'border-transparent')}
          >
            <Heading>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-[18px] bg-transparent px-[18px] py-4 text-left text-[16px] font-bold text-ink"
              >
                <span
                  aria-hidden="true"
                  className="flex size-8 flex-none items-center justify-center rounded-full bg-sky"
                >
                  Q
                </span>
                <span className="flex-auto">{item.question}</span>
                <span aria-hidden="true" className="flex-none text-[22px]">
                  {isOpen ? '−' : '+'}
                </span>
              </button>
            </Heading>
            <div id={panelId} hidden={!isOpen} className="px-[18px] pb-[18px] text-[16px]">
              {item.answer}
            </div>
          </div>
        )
      })}
    </div>
  )
}
