import { describe, expect, it } from 'vitest'
import en from '../../messages/en.json'
import ja from '../../messages/ja.json'

/** Flattens a JSON value to `path` → kind (arrays record their length). */
function shape(value: unknown, path = ''): Record<string, string> {
  if (Array.isArray(value)) {
    return value.reduce<Record<string, string>>(
      (acc, item, i) => ({ ...acc, ...shape(item, `${path}[${i}]`) }),
      { [`${path}#length`]: String(value.length) },
    )
  }
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).reduce<Record<string, string>>(
      (acc, [key, item]) => ({ ...acc, ...shape(item, path ? `${path}.${key}` : key) }),
      {},
    )
  }
  return { [path]: typeof value }
}

describe('messages', () => {
  it('AC22: ja.json and en.json have identical key paths and array lengths', () => {
    expect(shape(en)).toEqual(shape(ja))
  })

  it('ja.json says 園児の皆さん, never お子さま, when addressing schools (CLAUDE.md copy rule)', () => {
    expect(JSON.stringify(ja)).not.toContain('お子さま')
  })
})

describe('link keys', () => {
  it('every header.nav and footer.links key maps to a route', async () => {
    const { routes } = await import('../lib/site')
    for (const messages of [ja, en]) {
      const items = [...messages.header.nav, ...messages.footer.links] as { key: string }[]
      for (const item of items) expect(Object.keys(routes)).toContain(item.key)
    }
  })

  it('AC6: every home.features and home.pageCards item has a route key', async () => {
    const { routes } = await import('../lib/site')
    const expected = {
      features: ['how', 'teachers', 'teachers', 'curriculum'],
      pageCards: ['teachers', 'curriculum', 'how', 'faq'],
    }
    for (const messages of [ja, en]) {
      expect(messages.home.features.map((f) => f.key)).toEqual(expected.features)
      expect(messages.home.pageCards.map((f) => f.key)).toEqual(expected.pageCards)
      for (const item of [...messages.home.features, ...messages.home.pageCards]) {
        expect(Object.keys(routes)).toContain(item.key)
      }
    }
  })
})
