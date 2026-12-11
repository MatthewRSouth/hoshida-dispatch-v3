/** Shape of `curriculum.months[]` in messages (read with `t.raw`). */
export interface CurriculumMonth {
  /** 0 spring, 1 summer, 2 autumn, 3 winter. */
  season: number
  m: string
  theme: string
  acts: readonly string[]
  ev: string
  evd: string
  evp: string
  craft: string
  words: readonly string[]
}

export const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const
export type SeasonKey = (typeof SEASONS)[number]

export interface MonthGroups {
  /** Months per season, in the order the data lists them. */
  groups: Record<SeasonKey, CurriculumMonth[]>
  /** Months whose `season` is not 0–3. They are left out of every group. */
  skipped: CurriculumMonth[]
}

/** Groups the year's months by season index, keeping their order. Bad indexes are reported, never thrown. */
export function groupMonthsBySeason(months: readonly CurriculumMonth[]): MonthGroups {
  const groups: Record<SeasonKey, CurriculumMonth[]> = { spring: [], summer: [], autumn: [], winter: [] }
  const skipped: CurriculumMonth[] = []
  for (const month of months) {
    const season = Number.isInteger(month.season) ? SEASONS[month.season] : undefined
    if (season) groups[season].push(month)
    else skipped.push(month)
  }
  return { groups, skipped }
}
