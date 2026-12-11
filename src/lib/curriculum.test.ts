import { describe, expect, it } from 'vitest'
import en from '../../messages/en.json'
import ja from '../../messages/ja.json'
import { groupMonthsBySeason, type CurriculumMonth } from './curriculum'

const month = (season: number, m: string): CurriculumMonth => ({
  season,
  m,
  theme: '',
  acts: [],
  ev: '',
  evd: '',
  evp: '',
  craft: '',
  words: [],
})

describe('groupMonthsBySeason', () => {
  it('puts the 12 message months into 4 seasons of 3, keeping data order (spring = 4月, 5月, 3月)', () => {
    const { groups, skipped } = groupMonthsBySeason(ja.curriculum.months)
    expect(skipped).toEqual([])
    expect(Object.values(groups).map((g) => g.length)).toEqual([3, 3, 3, 3])
    expect(groups.spring.map((g) => g.m)).toEqual(['4月', '5月', '3月'])
    expect(groups.winter.map((g) => g.m)).toEqual(['12月', '1月', '2月'])
    expect(groupMonthsBySeason(en.curriculum.months).groups.spring.map((g) => g.m)).toEqual(['April', 'May', 'March'])
  })

  it('reports months with an out-of-range or non-integer season instead of throwing', () => {
    const bad = [month(4, 'x'), month(-1, 'y'), month(1.5, 'z')]
    const { groups, skipped } = groupMonthsBySeason([month(0, 'a'), ...bad])
    expect(groups.spring.map((g) => g.m)).toEqual(['a'])
    expect(skipped).toEqual(bad)
  })
})
