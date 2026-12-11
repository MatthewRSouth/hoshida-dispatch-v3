import { Photo, type PhotoTone } from '@/components/ui/Photo'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Tabs, type TabItem } from '@/components/ui/Tabs'
import { groupMonthsBySeason, SEASONS, type CurriculumMonth, type SeasonKey } from '@/lib/curriculum'

export const YEAR_TITLE_ID = 'curriculum-year-title'

/** Labels and joiners from `curriculum.*` messages. */
export interface SeasonYearLabels {
  eyebrow: string
  title: string
  lead: string
  note: string
  eventLabel: string
  actsLabel: string
  craftLabel: string
  /** Label/value separator (`：` / `: `). */
  sep: string
  /** Joins a month's activities. */
  actsSep: string
  /** Joins a season's event names on its tab. */
  eventsSep: string
  /** Between the event name and its description. */
  descSep: string
}

interface SeasonYearProps {
  labels: SeasonYearLabels
  /** `curriculum.seasons`, spring first. */
  seasons: readonly string[]
  /** `curriculum.seasonMonths`, spring first. */
  seasonMonths: readonly string[]
  months: readonly CurriculumMonth[]
}

// Complete static class strings per season (Tailwind scans source text).
const monthTints: Record<SeasonKey, string> = {
  spring: 'bg-spring-tint',
  summer: 'bg-summer-tint',
  autumn: 'bg-autumn-tint',
  winter: 'bg-winter-tint',
}
const monthBands: Record<SeasonKey, string> = {
  spring: 'bg-spring',
  summer: 'bg-summer',
  autumn: 'bg-autumn',
  winter: 'bg-winter',
}
const photoTones: Record<SeasonKey, PhotoTone> = { spring: 'pink', summer: 'blue', autumn: 'yellow', winter: 'purple' }

function MonthRow({ month, season, labels }: { month: CurriculumMonth; season: SeasonKey; labels: SeasonYearLabels }) {
  return (
    <article className={`flex flex-wrap gap-x-6 gap-y-4 rounded-[26px] p-3.5 ${monthTints[season]}`}>
      <Photo aspect="4/3" radius="18" tone={photoTones[season]} caption={month.evp} className="min-w-0 flex-[0_1_260px]" />
      <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-1.5 px-1.5 py-1">
        <div className="flex flex-wrap items-center gap-3">
          <span className={`rounded-full px-3.5 py-0.5 text-[16px] font-bold ${monthBands[season]}`}>{month.m}</span>
          <h3 className="text-[20px] font-bold">{month.theme}</h3>
        </div>
        <p className="text-[15px]">
          <strong>
            {labels.eventLabel}
            {labels.sep}
            {month.ev}
          </strong>
          {labels.descSep}
          {month.evd}
        </p>
        <p className="text-[15px]">
          {labels.actsLabel}
          {labels.sep}
          {month.acts.join(labels.actsSep)}
        </p>
        <div className="flex flex-wrap items-center gap-2 text-[15px]">
          <span>
            <strong>
              {labels.craftLabel}
              {labels.sep}
            </strong>
            {month.craft}
          </span>
          {month.words.map((word, i) => (
            <span
              key={`${i}-${word}`}
              lang="en"
              className="rounded-[12px_12px_12px_3px] bg-ink px-2.5 py-0.5 text-[13px] font-bold text-white"
            >
              {word}
            </span>
          ))}
        </div>
      </div>
    </article>
  )
}

/** "Our year": one card tab per season; each panel lists that season's months. */
export function SeasonYear({ labels, seasons, seasonMonths, months }: SeasonYearProps) {
  const { groups } = groupMonthsBySeason(months)

  const tabs: TabItem[] = SEASONS.map((season, s) => ({
    id: season,
    label: seasons[s] ?? '',
    sub: seasonMonths[s],
    note: groups[season].map((month) => month.ev).join(labels.eventsSep),
    season,
    panel: groups[season].map((month, i) => (
      <MonthRow key={`${i}-${month.m}`} month={month} season={season} labels={labels} />
    )),
  }))

  return (
    <section aria-labelledby={YEAR_TITLE_ID} className="rounded-t-section bg-white py-[84px]">
      <div className="mx-auto max-w-[1200px] px-5">
        <SectionHeading
          id={YEAR_TITLE_ID}
          eyebrow={labels.eyebrow}
          eyebrowTone="rose"
          eyebrowLang="en"
          title={labels.title}
          lead={labels.lead}
          size="md"
          leading="body"
          className="mb-7"
        />
        <Tabs
          label={labels.title}
          items={tabs}
          variant="card"
          panelClassName="flex flex-col gap-3.5 rounded-panel border-[3px] border-ink bg-cream px-[clamp(14px,3vw,30px)] py-[22px]"
        />
        <p className="mt-3.5 text-center text-[14px] text-ink-muted">{labels.note}</p>
      </div>
    </section>
  )
}
