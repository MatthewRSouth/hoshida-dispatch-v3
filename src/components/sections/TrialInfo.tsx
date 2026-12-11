import { Photo } from '@/components/ui/Photo'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { InfoList, type InfoRow } from './InfoList'

export const TRIAL_TITLE_ID = 'how-trial-title'

interface TrialInfoProps {
  title: string
  lead: string
  photoCaption: string
  rows: readonly InfoRow[]
}

/** "About the free trial lesson": photo beside the lead and a facts list. */
export function TrialInfo({ title, lead, photoCaption, rows }: TrialInfoProps) {
  return (
    <section aria-labelledby={TRIAL_TITLE_ID} className="rounded-t-section bg-sun py-20">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-12 gap-y-7 px-5">
        <Photo
          aspect="4/3"
          radius="32"
          caption={photoCaption}
          className="min-w-0 flex-[1_1_360px] border-[6px] border-white text-[14px]"
        />
        <div className="min-w-0 flex-[1_1_420px]">
          <SectionHeading id={TRIAL_TITLE_ID} title={title} size="md" leading="body" align="start" width="none" />
          <p className="mt-3 mb-[18px] text-[17px]">{lead}</p>
          <InfoList rows={rows} size="sm" className="rounded-[24px] bg-white p-2" />
        </div>
      </div>
    </section>
  )
}
