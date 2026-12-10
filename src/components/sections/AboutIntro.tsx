import { Photo } from '@/components/ui/Photo'
import { SectionHeading } from '@/components/ui/SectionHeading'

export const HOME_ABOUT_TITLE_ID = 'home-about-title'

interface AboutIntroProps {
  eyebrow: string
  title: string
  body1: string
  body2: string
  photo: string
}

/** "What is Hoshida Dispatch?": photo and two paragraphs. */
export function AboutIntro({ eyebrow, title, body1, body2, photo }: AboutIntroProps) {
  return (
    <section aria-labelledby={HOME_ABOUT_TITLE_ID} className="pt-20 pb-10">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-14 gap-y-8 px-5">
        <Photo tone="green" aspect="4/3" radius="36" caption={photo} className="min-w-0 flex-[1_1_380px] text-[14px]" />
        <div className="min-w-0 flex-[1_1_420px]">
          <SectionHeading
            id={HOME_ABOUT_TITLE_ID}
            eyebrow={eyebrow}
            eyebrowLang="en"
            title={title}
            size="md"
            align="start"
          />
          <p className="mt-4 text-[17px]">{body1}</p>
          <p className="mt-3 text-[17px]">{body2}</p>
        </div>
      </div>
    </section>
  )
}
