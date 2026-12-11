import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'
import en from '../messages/en.json'
import ja from '../messages/ja.json'

const BASE = 'http://localhost:3000'
const LOCALES = [
  { url: '/curriculum', prefix: '', lang: 'ja', m: ja.curriculum, nav: ja.header.nav },
  { url: '/en/curriculum', prefix: '/en', lang: 'en', m: en.curriculum, nav: en.header.nav },
] as const
type Messages = (typeof LOCALES)[number]['m']

const rgb = (hex: string): string => {
  const n = parseInt(hex.slice(1), 16)
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`
}
const px = (value: string): number => Number.parseFloat(value)

async function open(page: Page, url: string, width = 1440, height = 900): Promise<void> {
  await page.setViewportSize({ width, height })
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
}

const sections = (page: Page): Locator => page.locator('#main > section')
const ageTabs = (page: Page): Locator => sections(page).nth(2).getByRole('tab')
const seasonTabs = (page: Page): Locator => sections(page).nth(4).getByRole('tab')
const visiblePanel = (section: Locator): Locator => section.locator('[role="tabpanel"]:not([hidden])')

type Styles = Record<string, string>
async function styles(locator: Locator, props: readonly string[]): Promise<Styles> {
  return locator.evaluate(
    (el, names) => {
      const s = getComputedStyle(el)
      return Object.fromEntries(names.map((n) => [n, s.getPropertyValue(n)]))
    },
    [...props],
  )
}

/** Font size and line height (px) of the first match, ±1px on the line height. */
async function expectType(locator: Locator, size: number, lineHeight: number, label: string): Promise<void> {
  const s = await styles(locator.first(), ['font-size', 'line-height'])
  expect(px(s['font-size']), `${label} font-size`).toBeCloseTo(size, 0)
  expect(Math.abs(px(s['line-height']) - lineHeight), `${label} line-height ${s['line-height']}`).toBeLessThanOrEqual(1)
}

async function expectRadius(locator: Locator, radius: number, label: string): Promise<void> {
  const s = await styles(locator.first(), ['border-top-left-radius'])
  expect(px(s['border-top-left-radius']), `${label} radius`).toBe(radius)
}

const monthsOf = (m: Messages, season: number) => m.months.filter((month) => month.season === season)

/** The texts of every element in `root`, trimmed. */
async function textsIn(root: Locator): Promise<Set<string>> {
  return new Set(
    (await root.locator('*').evaluateAll((els) => els.map((el) => (el.textContent ?? '').trim()))).filter(Boolean),
  )
}

test.describe('AC1: route', () => {
  for (const { url, lang, m, nav } of LOCALES) {
    test(url, async ({ page }) => {
      const res = await page.goto(url)
      expect(res?.status()).toBe(200)
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(page.locator('#main h1')).toHaveText(m.title)
      const label = nav.find((n) => n.key === 'curriculum')?.label ?? ''
      await page.setViewportSize({ width: 1440, height: 900 })
      await expect(page.locator('header a[aria-current="page"]:visible')).toContainText(label)
    })
  }

  test('/ja/curriculum redirects and /curriculum/ resolves', async ({ page }) => {
    await page.goto('/ja/curriculum')
    await expect(page).toHaveURL(`${BASE}/curriculum`)
    const res = await page.goto('/curriculum/')
    expect(res?.status()).toBe(200)
    await expect(page).toHaveURL(`${BASE}/curriculum`)
  })
})

test.describe('AC2: sections in order, labelled', () => {
  for (const { url, m } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url)
      const all = sections(page)
      // Hero, Approach, Age, Flow, Year, Parents, Band.
      await expect(all).toHaveCount(7)
      for (let i = 0; i < 7; i++) {
        const labelledby = await all.nth(i).getAttribute('aria-labelledby')
        expect(labelledby, `section ${i}`).toBeTruthy()
        const tag = await all.nth(i).locator(`#${labelledby}`).evaluate((el) => el.tagName)
        expect(['H1', 'H2']).toContain(tag)
      }
      await expect(all.nth(1).locator('article')).toHaveCount(4)
      await expect(all.nth(2).getByRole('tab')).toHaveCount(4)
      await expect(all.nth(3).locator('ol > li')).toHaveCount(6)
      await expect(all.nth(4).getByRole('tab')).toHaveCount(4)
      await expect(all.nth(5).locator('aside')).toHaveAttribute('aria-label', m.newsLabel)
      await expect(all.nth(6).locator('h2')).toHaveText(m.bandTitle)
    })
  }
})

test.describe('AC3: headings', () => {
  for (const { url, m } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url)
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('#main h2')).toHaveText([
        m.approachTitle,
        m.ageTitle,
        m.flowTitle,
        m.yearTitle,
        m.parentTitle,
        m.bandTitle,
      ])
      await expect(page.locator('#main h3:visible')).toHaveText([
        ...m.pillars.map((p) => p.t),
        ...m.flow.map((f) => `${f.t} ${f.d}`),
        ...monthsOf(m, 0).map((month) => month.theme),
        ...m.parentItems.map((p) => p.t),
      ])
      const levels = await page
        .locator('#main :is(h1,h2,h3,h4,h5,h6)')
        .evaluateAll((els) => els.map((el) => Number(el.tagName.slice(1))))
      levels.reduce((prev, level) => {
        expect(level - prev).toBeLessThanOrEqual(1)
        return level
      }, 0)
    })
  }
})

test.describe('AC4 + AC5: copy comes from messages', () => {
  for (const { url, m } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url)
      const main = page.locator('#main')
      const texts = await textsIn(main)
      const strings: string[] = [
        m.home,
        m.crumb,
        m.eyebrow,
        m.title,
        m.lead,
        m.heroPhoto,
        m.approachTitle,
        m.approachLead,
        ...m.pillars.flatMap((p) => [p.t, p.d, p.p]),
        m.approachNote,
        m.ageTitle,
        m.ageLead,
        m.sampleNote,
        ...m.flow.flatMap((f) => [f.t, f.d, f.why]),
        m.yearEyebrow,
        m.yearTitle,
        m.yearLead,
        m.yearNote,
        ...m.seasons,
        ...m.seasonMonths,
        ...[0, 1, 2, 3].map((s) => monthsOf(m, s).map((month) => month.ev).join(m.eventsSep)),
        m.parentTitle,
        m.parentLead,
        ...m.parentItems.flatMap((p) => [p.t, p.d]),
        m.newsSample,
        m.newsTitle,
        ...m.news.flatMap((n) => [n.k, n.v]),
        m.bandTitle,
        m.bandLead,
        m.ctaTrial,
      ]
      for (const text of strings) expect(texts.has(text), text).toBe(true)
      await expect(main.locator('nav')).toHaveAttribute('aria-label', m.crumbLabel)

      // Every age panel, after selecting its tab.
      const agePanelSection = sections(page).nth(2)
      for (let i = 0; i < m.ages.length; i++) {
        await ageTabs(page).nth(i).click()
        const panelTexts = await textsIn(visiblePanel(agePanelSection))
        const age = m.ages[i]
        for (const text of [
          m.goalLabel,
          m.phrasesLabel,
          age.goal,
          age.len,
          age.about,
          ...age.themes.flatMap((th) => [th.s, th.t, th.d, th.p]),
          ...age.phrases,
        ]) {
          expect(panelTexts.has(text), `age ${i}: ${text}`).toBe(true)
        }
      }

      // Every season panel, after selecting its tab.
      const yearSection = sections(page).nth(4)
      for (let s = 0; s < 4; s++) {
        await seasonTabs(page).nth(s).click()
        const panel = visiblePanel(yearSection)
        await expect(panel.locator('article')).toHaveCount(3)
        await expect(panel.locator('h3')).toHaveText(monthsOf(m, s).map((month) => month.theme))
        const panelTexts = await textsIn(panel)
        for (const month of monthsOf(m, s)) {
          for (const text of [
            month.m,
            month.theme,
            month.evp,
            `${m.eventLabel}${m.sep}${month.ev}`,
            `${m.eventLabel}${m.sep}${month.ev}${m.descSep}${month.evd}`,
            `${m.actsLabel}${m.sep}${month.acts.join(m.actsSep)}`,
            `${m.craftLabel}${m.sep}${month.craft}`,
            ...month.words,
          ]) {
            expect(panelTexts.has(text), `season ${s}: ${text}`).toBe(true)
          }
        }
      }

      await expect(page.locator('body')).not.toContainText(/\bcurriculum\.[A-Za-z]/)
      const bracketed = [m.approachNote, m.parentItems[0].d, m.parentItems[1].d, m.news[1].v, m.bandLead]
      expect(bracketed.every((s) => /\[.+?\]/.test(s))).toBe(true)
      for (const text of bracketed) await expect(main).toContainText(text)
      const all = (await main.textContent()) ?? ''
      for (const banned of ['念法', 'Nenpo', 'Ninpo']) expect(all).not.toContain(banned)
    })
  }

  test('English inline phrases carry lang="en" on the Japanese page', async ({ page }) => {
    await open(page, '/curriculum')
    const m = ja.curriculum
    await expect(page.locator('#main p[lang="en"]', { hasText: m.eyebrow })).toHaveCount(1)
    await expect(page.locator('#main p[lang="en"]', { hasText: m.yearEyebrow })).toHaveCount(1)
    const age = visiblePanel(sections(page).nth(2))
    await expect(age.locator('[lang="en"]')).toHaveText([...m.ages[2].themes.map((th) => th.t), ...m.ages[2].phrases])
    await expect(sections(page).nth(3).locator('h3 [lang="en"]')).toHaveText(m.flow.map((f) => f.t))
    await expect(visiblePanel(sections(page).nth(4)).locator('[lang="en"]')).toHaveText(
      monthsOf(m, 0).flatMap((month) => month.words),
    )
  })
})

test.describe('AC6: links', () => {
  for (const { url, prefix } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url)
      const hrefs = await page.locator('#main a').evaluateAll((els) => els.map((el) => el.getAttribute('href')))
      expect(hrefs).toEqual([prefix || '/', `${prefix}/contact?type=trial`])
    })
  }
})

test.describe('AC7 + AC8: tabs', () => {
  for (const { url, m } of LOCALES) {
    test(`${url}: age tabs`, async ({ page }) => {
      await open(page, url)
      const list = sections(page).nth(2).getByRole('tablist')
      await expect(list).toHaveAttribute('aria-label', m.ageTitle)
      const tabs = ageTabs(page)
      await expect(tabs).toHaveText(m.ages.map((a) => a.tab))
      await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true')
      const panel = visiblePanel(sections(page).nth(2))
      await expect(panel).toContainText(m.ages[2].goal)
      await tabs.nth(2).focus()
      await page.keyboard.press('ArrowRight')
      await expect(tabs.nth(3)).toBeFocused()
      await expect(panel).toContainText(m.ages[3].goal)
      await page.keyboard.press('ArrowRight')
      await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true')
      await page.keyboard.press('End')
      await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true')
      await page.keyboard.press('Home')
      await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true')
      await page.keyboard.press('ArrowLeft')
      await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true')
      await tabs.nth(1).click()
      await expect(visiblePanel(sections(page).nth(2))).toContainText(m.ages[1].about)
    })

    test(`${url}: season tabs`, async ({ page }) => {
      await open(page, url)
      const list = sections(page).nth(4).getByRole('tablist')
      await expect(list).toHaveAttribute('aria-label', m.yearTitle)
      const tabs = seasonTabs(page)
      await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true')
      for (let s = 0; s < 4; s++) {
        expect(await tabs.nth(s).getAttribute('aria-label')).toBeNull()
        const events = monthsOf(m, s).map((month) => month.ev).join(m.eventsSep)
        // No aria-label: the accessible name is the visible text (season, months, events).
        await expect(tabs.nth(s)).toHaveText(`${m.seasons[s]}${m.seasonMonths[s]}${events}`)
      }
      const panel = visiblePanel(sections(page).nth(4))
      await expect(panel.locator('h3')).toHaveText(monthsOf(m, 0).map((month) => month.theme))
      await tabs.nth(0).focus()
      await page.keyboard.press('ArrowLeft')
      await expect(tabs.nth(3)).toBeFocused()
      await expect(panel.locator('h3')).toHaveText(monthsOf(m, 3).map((month) => month.theme))
      await page.keyboard.press('ArrowDown')
      await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true')
    })
  }
})

test('AC9: computed styles at 1440', async ({ page }) => {
  await open(page, '/curriculum', 1440)
  const all = sections(page)

  // Hero
  const hero = all.nth(0)
  await expect(hero).toHaveCSS('background-color', rgb('#ddf1ff'))
  await expect(hero.locator('p[lang="en"]')).toHaveCSS('color', rgb('#164f9c'))
  await expectType(hero.locator('h1'), 50, 67.5, 'h1')
  await expectType(hero.locator('h1 + p'), 18, 31.5, 'hero lead')

  // Approach
  const approach = all.nth(1)
  expect(px((await styles(approach, ['padding-top']))['padding-top'])).toBe(80)
  expect(px((await styles(approach, ['padding-bottom']))['padding-bottom'])).toBe(64)
  await expectType(approach.locator('h2'), 38, 66.5, 'approach h2')
  await expectType(approach.locator('h2 + p'), 17, 29.75, 'approach lead')
  await expect(approach.locator('h2 + p')).toHaveCSS('color', rgb('#4a4e72'))
  const pillarBgs = ['#ffe3da', '#ddf6ea', '#ddf1ff', '#eee8ff']
  for (let i = 0; i < 4; i++) await expect(approach.locator('article').nth(i)).toHaveCSS('background-color', rgb(pillarBgs[i]))
  await expectRadius(approach.locator('article'), 28, 'pillar')
  await expectRadius(approach.locator('article .ph'), 20, 'pillar photo')
  await expectType(approach.locator('article h3'), 20, 35, 'pillar h3')
  await expectType(approach.locator('article h3 + p'), 15, 26.25, 'pillar text')
  const note = approach.locator('> div > p').last()
  await expect(note).toHaveCSS('background-color', rgb('#ffffff'))
  await expectType(note, 16, 28, 'approach note')
  expect((await styles(note, ['max-width']))['max-width']).toBe('760px')

  // Age
  const age = all.nth(2)
  await expect(age).toHaveCSS('background-color', rgb('#ddf1ff'))
  const ageRadius = await styles(age, ['border-top-left-radius', 'border-bottom-left-radius'])
  expect([px(ageRadius['border-top-left-radius']), px(ageRadius['border-bottom-left-radius'])]).toEqual([64, 0])
  await expect(age.locator('h2 + p')).toHaveCSS('color', rgb('#23264a'))
  const onTab = ageTabs(page).nth(2)
  await expect(onTab).toHaveCSS('background-color', rgb('#1f6bd1'))
  const tabBox = (await onTab.boundingBox())!
  expect(Math.abs(tabBox.height - 54)).toBeLessThanOrEqual(1)
  const agePanel = visiblePanel(age)
  await expect(agePanel).toHaveCSS('background-color', rgb('#ffffff'))
  await expectRadius(agePanel, 36, 'age panel')
  expect(px((await styles(agePanel, ['padding-top']))['padding-top'])).toBe(36)
  await expectType(agePanel.locator('p').first(), 21, 36.75, 'goal')
  await expect(agePanel.locator('span').first()).toHaveCSS('background-color', rgb('#ffe27a'))
  const themeBgs = ['#ffe3ec', '#fff1b8', '#ffe0c7', '#ddf1ff']
  const themes = agePanel.locator('ul').first().locator('> li')
  for (let i = 0; i < 4; i++) await expect(themes.nth(i)).toHaveCSS('background-color', rgb(themeBgs[i]))
  await expectRadius(themes, 24, 'theme card')
  await expectType(themes.first().locator('[lang="en"]'), 22, 28.6, 'theme title')
  const phrase = agePanel.locator('ul').last().locator('li').first()
  await expect(phrase).toHaveCSS('background-color', rgb('#23264a'))
  await expectType(phrase, 18, 31.5, 'phrase')
  await expectType(age.locator('> div > p').last(), 14, 24.5, 'sample note')
  await expect(age.locator('> div > p').last()).toHaveCSS('color', rgb('#2e3358'))

  // Flow
  const flow = all.nth(3)
  const dots = flow.locator('ol > li > span[aria-hidden="true"]')
  const dotBgs = ['#ffe27a', '#ffd3c4', '#c9e8ff', '#c8f1dd', '#e2daff', '#ffd1e0']
  for (let i = 0; i < 6; i++) await expect(dots.nth(i)).toHaveCSS('background-color', rgb(dotBgs[i]))
  expect((await dots.first().boundingBox())!.width).toBe(44)
  await expectRadius(flow.locator('ol > li'), 24, 'flow row')
  await expectType(flow.locator('h3'), 18, 31.5, 'flow h3')
  await expectType(flow.locator('h3 + p'), 15, 26.25, 'flow why')

  // Year
  const year = all.nth(4)
  await expect(year).toHaveCSS('background-color', rgb('#ffffff'))
  await expect(year.locator('p[lang="en"]')).toHaveCSS('color', rgb('#a51f47'))
  const yearPanel = visiblePanel(year)
  await expect(yearPanel).toHaveCSS('background-color', rgb('#fff8e7'))
  await expect(yearPanel).toHaveCSS('border-top-width', '3px')
  await expectRadius(yearPanel, 36, 'season panel')
  const row = yearPanel.locator('article').first()
  await expect(row).toHaveCSS('background-color', rgb('#ffe9f0'))
  await expectRadius(row, 26, 'month row')
  await expect(row.locator('span').first()).toHaveCSS('background-color', rgb('#ff8fb1'))
  await expectType(row.locator('h3'), 20, 35, 'month h3')
  await expectType(row.locator('[lang="en"]'), 13, 22.75, 'word chip')
  await expectType(seasonTabs(page).nth(0).locator('span span').nth(1), 14, 18.9, 'season months')

  // Parents
  const parents = all.nth(5)
  await expect(parents).toHaveCSS('background-color', rgb('#ffe3ec'))
  await expectType(parents.locator('h2'), 38, 53.2, 'parents h2')
  await expectType(parents.locator('h2 + p'), 17, 29.75, 'parents lead')
  await expectType(parents.locator('li h3'), 18, 31.5, 'parent item h3')
  const aside = parents.locator('aside')
  await expect(aside).toHaveCSS('border-top-width', '3px')
  expect((await styles(aside, ['box-shadow']))['box-shadow']).toContain('0px 8px 0px')
  expect((await styles(aside, ['rotate', 'transform'])).rotate).toBe('1deg')
  await expectRadius(aside, 28, 'newsletter')
  await expectType(aside.locator('dt'), 13, 22.75, 'news dt')

  // Band
  const band = all.nth(6)
  expect(px((await styles(band, ['padding-top']))['padding-top'])).toBe(72)
  expect(px((await styles(band, ['padding-bottom']))['padding-bottom'])).toBe(88)
  await expect(band.locator('.bg-coral')).toHaveCSS('padding-top', '32px')
})

test.describe('AC11: responsive', () => {
  const xs = async (locator: Locator): Promise<number[]> =>
    locator.evaluateAll((els) => [...new Set(els.map((el) => Math.round(el.getBoundingClientRect().x)))])

  for (const { url } of LOCALES) {
    for (const width of [375, 768, 1024, 1440]) {
      test(`${url} at ${width}: no horizontal scroll`, async ({ page }) => {
        await open(page, url, width, 900)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
      })
    }
  }

  test('375: one column', async ({ page }) => {
    await open(page, '/curriculum', 375, 800)
    const all = sections(page)
    expect(await xs(all.nth(1).locator('article'))).toHaveLength(1)
    expect(await xs(visiblePanel(all.nth(2)).locator('ul').first().locator('> li'))).toHaveLength(1)
    expect(await xs(all.nth(3).locator('ol > li'))).toHaveLength(1)
    expect(await xs(seasonTabs(page))).toHaveLength(1)
    const parentsText = (await all.nth(5).locator('h2').boundingBox())!
    expect((await all.nth(5).locator('aside').boundingBox())!.y).toBeGreaterThan(parentsText.y)
  })

  test('1440: columns', async ({ page }) => {
    await open(page, '/curriculum', 1440)
    const all = sections(page)
    expect(await xs(all.nth(1).locator('article'))).toHaveLength(4)
    expect(await xs(visiblePanel(all.nth(2)).locator('ul').first().locator('> li'))).toHaveLength(4)
    expect(await xs(all.nth(3).locator('ol > li'))).toHaveLength(3)
    expect(await xs(seasonTabs(page))).toHaveLength(4)
    const h2 = (await all.nth(5).locator('h2').boundingBox())!
    expect((await all.nth(5).locator('aside').boundingBox())!.x).toBeGreaterThan(h2.x + 300)
  })
})

test.describe('AC12: axe finds no violations', () => {
  for (const { url } of LOCALES) {
    for (const width of [375, 1440]) {
      test(`${url} at ${width}px, default and last tabs`, async ({ page }) => {
        await open(page, url, width, 900)
        const run = async (): Promise<string[]> =>
          (await new AxeBuilder({ page }).analyze()).violations.map(
            (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html.slice(0, 160)).join(' | ')}`,
          )
        expect(await run()).toEqual([])
        await ageTabs(page).nth(3).click()
        await seasonTabs(page).nth(3).click()
        expect(await run()).toEqual([])
      })
    }
  }
})

test.describe('AC13: metadata', () => {
  for (const { url, prefix, m } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url)
      await expect(page).toHaveTitle(m.metaTitle)
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', m.metaDescription)
      const hrefOf = async (selector: string): Promise<string> =>
        new URL((await page.locator(selector).getAttribute('href')) ?? '').href
      expect(await hrefOf('link[rel="canonical"]')).toBe(`${BASE}${prefix}/curriculum`)
      expect(await hrefOf('link[rel="alternate"][hreflang="ja"]')).toBe(`${BASE}/curriculum`)
      expect(await hrefOf('link[rel="alternate"][hreflang="en"]')).toBe(`${BASE}/en/curriculum`)
      expect(await hrefOf('link[rel="alternate"][hreflang="x-default"]')).toBe(`${BASE}/curriculum`)
    })
  }
})

test.describe('AC14: keyboard', () => {
  for (const { url, prefix, m } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url, 1440, 900)
      const expected = [
        `a:${prefix || '/'}`,
        `tab:${m.ages[2].tab}`,
        'tabpanel',
        `tab:${m.seasons[0]}`,
        'tabpanel',
        `a:${prefix}/contact?type=trial`,
      ]
      const seen: string[] = []
      for (let i = 0; i < 80 && seen.length < expected.length; i++) {
        await page.keyboard.press('Tab')
        const info = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement
          const s = getComputedStyle(el)
          const role = el.getAttribute('role')
          const label =
            el.tagName === 'A'
              ? `a:${el.getAttribute('href')}`
              : role === 'tab'
                ? `tab:${el.querySelector('span span')?.textContent ?? el.textContent}`
                : (role ?? el.tagName)
          return { label, inMain: !!el.closest('#main'), outline: `${s.outlineStyle} ${s.outlineWidth}` }
        })
        if (info.inMain) {
          expect(info.outline, info.label).toBe('solid 3px')
          seen.push(info.label)
        }
      }
      expect(seen).toEqual(expected)
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(`${BASE}${prefix}/contact?type=trial`)
    })
  }

  test('decorations are hidden from assistive tech', async ({ page }) => {
    await open(page, '/curriculum')
    await expect(page.locator('#main ol > li > [aria-hidden="true"]')).toHaveCount(6)
    expect(await page.locator('#main [aria-hidden="true"] :is(a, button, input, [tabindex])').count()).toBe(0)
  })
})

test.describe('AC15: targets ≥ 44px', () => {
  for (const { url } of LOCALES) {
    for (const width of [375, 1440]) {
      test(`${url} at ${width}`, async ({ page }) => {
        await open(page, url, width, 900)
        const heights = await page
          .locator('#main :is(a, [role="tab"])')
          .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))
        expect(heights.length).toBe(10)
        for (const h of heights) expect(h).toBeGreaterThanOrEqual(44)
      })
    }
  }
})
