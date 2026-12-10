import type { ReactNode } from 'react'
import { Photo, type PhotoTone } from '@/components/ui/Photo'
import { SectionHeading } from '@/components/ui/SectionHeading'

export const PARENT_VOICES_TITLE_ID = 'teachers-voices-title'

/** Shape of `teachers.voices[]` in messages (read with `t.raw`). */
export interface ParentVoiceItem {
  q: string
  r: string
  p: string
}

interface ParentVoicesProps {
  eyebrow: string
  title: string
  lead: string
  items: readonly ParentVoiceItem[]
  /** The CTA band that closes the section, as in the design. */
  children: ReactNode
}

const photoTones: readonly PhotoTone[] = ['pink', 'green']

/** Quotes from the parent school's families and staff, plus the closing CTA band. */
export function ParentVoices({ eyebrow, title, lead, items, children }: ParentVoicesProps) {
  return (
    <section aria-labelledby={PARENT_VOICES_TITLE_ID} className="rounded-t-section bg-sun py-[84px]">
      <div className="mx-auto max-w-[1200px] px-5">
        <SectionHeading
          id={PARENT_VOICES_TITLE_ID}
          eyebrow={eyebrow}
          eyebrowTone="brown"
          eyebrowLang="en"
          title={title}
          lead={lead}
          size="md"
          leadTone="ink"
          width="lg"
          className="mb-9"
        />
        <div className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))]">
          {items.map((item, i) => (
            <figure key={`${i}-${item.r}`} className="m-0 flex flex-col gap-4 rounded-[34px] bg-white p-7">
              {/* The caption comes first so it is the figure's accessible name; the avatar is decorative. */}
              <figcaption className="flex items-center gap-4 text-[17px] font-bold">
                <div aria-hidden="true" className="flex-none">
                  <Photo
                    aspect="1/1"
                    radius="full"
                    tone={photoTones[i % 2]}
                    caption={item.p}
                    className="size-[92px] p-3 text-[11px]"
                  />
                </div>
                <span>{item.r}</span>
              </figcaption>
              <blockquote className="m-0 text-[18px] leading-[1.85]">{item.q}</blockquote>
            </figure>
          ))}
        </div>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  )
}
