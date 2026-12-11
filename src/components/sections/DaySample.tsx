import { SectionHeading } from '@/components/ui/SectionHeading'
import { RoleSplit } from './RoleSplit'
import { Timetable, type TimetableRow } from './Timetable'

export const DAY_TITLE_ID = 'how-day-title'

interface DaySampleProps {
  eyebrow: string
  title: string
  lead: string
  rows: readonly TimetableRow[]
  teacher: { title: string; items: readonly string[] }
  school: { title: string; items: readonly string[] }
  note: string
}

/** "A day with us": the sample timetable beside who does what. */
export function DaySample({ eyebrow, title, lead, rows, teacher, school, note }: DaySampleProps) {
  return (
    <section id="day" aria-labelledby={DAY_TITLE_ID} className="py-[84px]">
      <div className="mx-auto max-w-[1200px] px-5">
        <SectionHeading
          id={DAY_TITLE_ID}
          eyebrow={eyebrow}
          eyebrowTone="blue-deep"
          eyebrowLang="en"
          title={title}
          lead={lead}
          size="md"
          leading="body"
          className="mb-8"
        />
        <div className="flex flex-wrap gap-6">
          <Timetable rows={rows} className="min-w-0 flex-[1_1_360px]" />
          <RoleSplit teacher={teacher} school={school} className="min-w-0 flex-[1.3_1_420px]" />
        </div>
        <p className="mt-3.5 text-center text-[14px] text-ink-muted">{note}</p>
      </div>
    </section>
  )
}
