import { FactsStrip, type Fact } from '@/components/ui/FactsStrip'
import { SectionHeading } from '@/components/ui/SectionHeading'

export const TEACHERS_WHO_TITLE_ID = 'teachers-who-title'

interface TeachersWhoProps {
  title: string
  body1: string
  body2: string
  trust: readonly Fact[]
}

/** "Who comes to your school": two paragraphs and the trust tiles. */
export function TeachersWho({ title, body1, body2, trust }: TeachersWhoProps) {
  return (
    <section aria-labelledby={TEACHERS_WHO_TITLE_ID} className="pt-20 pb-10">
      <div className="mx-auto max-w-[1120px] px-5">
        <SectionHeading id={TEACHERS_WHO_TITLE_ID} title={title} size="md" leading="body" align="start" />
        <div className="mt-4 grid gap-x-10 gap-y-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))]">
          <p className="text-[17px]">{body1}</p>
          <p className="text-[17px]">{body2}</p>
        </div>
        <FactsStrip variant="tiles" items={trust} className="mt-8" />
      </div>
    </section>
  )
}
