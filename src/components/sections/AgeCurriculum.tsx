import { Photo, type PhotoTone } from '@/components/ui/Photo'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Tabs, type TabItem } from '@/components/ui/Tabs'

export const AGE_TITLE_ID = 'curriculum-age-title'

/** Shape of `curriculum.ages[].themes[]` in messages. */
export interface AgeTheme {
  /** Season label. */
  s: string
  /** English theme title. */
  t: string
  d: string
  /** Photo caption. */
  p: string
}

/** Shape of `curriculum.ages[]` in messages (read with `t.raw`). */
export interface AgeItem {
  tab: string
  len: string
  goal: string
  about: string
  themes: readonly AgeTheme[]
  phrases: readonly string[]
}

interface AgeCurriculumProps {
  title: string
  lead: string
  goalLabel: string
  phrasesLabel: string
  note: string
  items: readonly AgeItem[]
  /** The design opens on 年中 (index 2). */
  defaultIndex?: number
}

// Theme card colours and photo tones, indexed `i % 4`.
const themeBgs = ['bg-pink', 'bg-butter', 'bg-apricot', 'bg-sky'] as const
const themeTones: readonly PhotoTone[] = ['pink', 'yellow', 'yellow', 'blue']

function AgePanel({ age, goalLabel, phrasesLabel }: { age: AgeItem; goalLabel: string; phrasesLabel: string }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5">
        <span className="rounded-full bg-sun px-4 py-[5px] text-[14px] font-bold">{goalLabel}</span>
        <p className="flex-[1_1_300px] text-[21px] font-bold">{age.goal}</p>
        <span className="rounded-full bg-mist px-3.5 py-1 text-[14px] font-bold">{age.len}</span>
      </div>
      <p className="text-[16px]">{age.about}</p>
      <ul className="m-0 grid list-none gap-4 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr))]">
        {age.themes.map((theme, i) => (
          <li
            key={`${i}-${theme.t}`}
            className={`flex flex-col gap-1.5 rounded-[24px] px-3 pt-3 pb-5 ${themeBgs[i % 4]}`}
          >
            <Photo aspect="4/3" radius="16" tone={themeTones[i % 4]} caption={theme.p} />
            <div className="flex flex-col gap-1 px-2 pt-1.5">
              <span className="self-start rounded-full bg-white px-3.5 py-0.5 text-[13px] font-bold">{theme.s}</span>
              <span lang="en" className="text-[22px] font-bold leading-[1.3]">
                {theme.t}
              </span>
              <span className="text-[15px]">{theme.d}</span>
            </div>
          </li>
        ))}
      </ul>
      <div>
        <p className="mb-3 text-[16px] font-bold">{phrasesLabel}</p>
        <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
          {age.phrases.map((phrase, i) => (
            <li
              key={`${i}-${phrase}`}
              lang="en"
              className="rounded-[22px_22px_22px_4px] bg-ink px-5 py-2.5 text-[18px] font-bold text-white"
            >
              {phrase}
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

/** "Curriculum by age": pill tabs, one panel per age group. */
export function AgeCurriculum({ title, lead, goalLabel, phrasesLabel, note, items, defaultIndex = 2 }: AgeCurriculumProps) {
  const tabs: TabItem[] = items.map((age, i) => ({
    id: `age-${i}`,
    label: age.tab,
    panel: <AgePanel age={age} goalLabel={goalLabel} phrasesLabel={phrasesLabel} />,
  }))

  return (
    <section aria-labelledby={AGE_TITLE_ID} className="rounded-t-section bg-sky py-20">
      <div className="mx-auto max-w-[1200px] px-5">
        <SectionHeading
          id={AGE_TITLE_ID}
          title={title}
          lead={lead}
          size="md"
          leading="body"
          leadTone="ink"
          className="mb-7"
        />
        <Tabs
          label={title}
          items={tabs}
          defaultIndex={defaultIndex}
          panelClassName="flex flex-col gap-6 rounded-panel bg-white px-[clamp(18px,4vw,44px)] py-9"
        />
        <p className="mt-3.5 text-center text-[14px] text-ink-muted">{note}</p>
      </div>
    </section>
  )
}
