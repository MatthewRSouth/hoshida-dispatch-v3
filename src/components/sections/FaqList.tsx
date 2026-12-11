'use client'

import { useState } from 'react'
import { Accordion, type AccordionItem } from '@/components/ui/Accordion'
import { cx } from '@/lib/cx'

/** Shape of `faq.cats[]` in messages (read with `t.raw`). */
export interface FaqTopic {
  title: string
  items: readonly { q: string; a: string }[]
}

interface FaqListProps {
  topics: readonly FaqTopic[]
  /** `aria-label` of the chip group. */
  filterLabel: string
  /** Label of the chip that shows every topic. */
  allLabel: string
}

// Topic dot colours, in the design's order (cycled with `i % 4`).
const dotColours = ['bg-summer', 'bg-dot-mint', 'bg-spring', 'bg-autumn'] as const

const chipBase =
  'min-h-11 cursor-pointer rounded-full border-[3px] border-ink px-[18px] py-2 text-[15px] leading-[1.75] font-bold'

/** Only the first question of the first topic starts open (as in the design). */
const FIRST_OPEN: readonly string[] = ['0']

/**
 * Topic filter chips + one accordion per topic. Every topic stays rendered (filtered-out
 * ones are `hidden`), so open questions survive a filter change and the HTML works without JS.
 */
export function FaqList({ topics, filterLabel, allLabel }: FaqListProps) {
  // null = all topics.
  const [selected, setSelected] = useState<number | null>(null)

  const chips: { label: string; value: number | null }[] = [
    { label: allLabel, value: null },
    ...topics.map((topic, index) => ({ label: topic.title, value: index })),
  ]

  return (
    <>
      <div role="group" aria-label={filterLabel} className="mb-7 flex flex-wrap gap-2.5">
        {chips.map((chip) => {
          const isPressed = chip.value === selected
          return (
            <button
              key={chip.value ?? 'all'}
              type="button"
              aria-pressed={isPressed}
              onClick={() => setSelected(chip.value)}
              className={cx(chipBase, isPressed ? 'bg-blue text-white' : 'bg-white text-ink')}
            >
              {chip.label}
            </button>
          )
        })}
      </div>
      <div className="flex flex-col gap-9">
        {topics.map((topic, topicIndex) => {
          const headingId = `faq-cat-${topicIndex}`
          const items: AccordionItem[] = topic.items.map((item, itemIndex) => ({
            id: String(itemIndex),
            question: item.q,
            answer: item.a,
          }))
          return (
            <section
              key={topic.title}
              aria-labelledby={headingId}
              hidden={selected !== null && selected !== topicIndex}
            >
              <h2 id={headingId} className="mb-3.5 flex items-center gap-2.5 text-[22px] leading-[1.75] font-bold">
                <span
                  aria-hidden="true"
                  className={cx('size-3.5 flex-none rounded-full', dotColours[topicIndex % dotColours.length])}
                />
                {topic.title}
              </h2>
              <Accordion items={items} headingLevel="h3" defaultOpen={topicIndex === 0 ? FIRST_OPEN : []} />
            </section>
          )
        })}
      </div>
    </>
  )
}
