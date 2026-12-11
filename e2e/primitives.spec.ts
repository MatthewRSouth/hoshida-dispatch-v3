import AxeBuilder from '@axe-core/playwright'
import { expect, test, type ConsoleMessage, type Locator, type Page } from '@playwright/test'
import en from '../messages/en.json'
import ja from '../messages/ja.json'
import { ALL_URLS, KS_URLS } from './helpers'

type Messages = typeof ja
const LOCALES: ReadonlyArray<{ url: (typeof KS_URLS)[number]; lang: 'ja' | 'en'; m: Messages }> = [
  { url: KS_URLS[0], lang: 'ja', m: ja },
  { url: KS_URLS[1], lang: 'en', m: en },
]
const WIDTHS = [375, 1440] as const
/** `#rrggbb` to the `rgb(r, g, b)` string getComputedStyle returns. */
function rgb(hex: string): string {
  const n = parseInt(hex.slice(1), 16)
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`
}
const C = {
  coral: rgb('#ff7a59'),
  ink: rgb('#23264a'),
  inkSoft: rgb('#4a4e72'),
  inkMuted: rgb('#2e3358'),
  white: rgb('#ffffff'),
  blue: rgb('#1f6bd1'),
  blueDeep: rgb('#164f9c'),
  cream: rgb('#fff8e7'),
  sky: rgb('#ddf1ff'),
  peach: rgb('#ffe3da'),
  sun: rgb('#ffe27a'),
  mist: rgb('#f2f2f7'),
  sand: rgb('#f1e4bf'),
  mint: rgb('#ddf6ea'),
  lavender: rgb('#eee8ff'),
  green: rgb('#1e7a52'),
  purple: rgb('#4b36b8'),
  summerTint: rgb('#e3f3ff'),
}
const TRANSPARENT = 'rgba(0, 0, 0, 0)'
const shadow = (px: number): string => `${C.ink} 0px ${px}px 0px 0px`

/** Tailwind composes box-shadow with transparent ring/inset layers; keep only the visible ones. */
function visibleShadow(value: string): string {
  const kept = value
    .split(/,\s(?![^(]*\))/)
    .filter((layer) => layer !== 'rgba(0, 0, 0, 0) 0px 0px 0px 0px')
  return kept.length > 0 ? kept.join(', ') : 'none'
}

/** Number of grid columns actually laid out (auto-fit leaves collapsed 0px tracks in the computed value). */
async function gridColumns(locator: Locator): Promise<number> {
  return locator.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').filter((track) => track !== '0px').length)
}

interface StyleSpec {
  bg?: string
  color?: string
  /** All four sides share this border width and colour. */
  border?: { width: number; color: string }
  /** Pixels, or `'pill'` for fully rounded. */
  radius?: number | 'pill'
  shadow?: string
  fontSize?: number
  fontWeight?: string
  /** [top, right, bottom, left], ±1px. */
  padding?: [number, number, number, number]
  minHeight?: number
  lineHeight?: number
  marginTop?: number
}

async function styleOf(locator: Locator): Promise<Record<string, string>> {
  return locator.evaluate((el) => {
    const s = getComputedStyle(el)
    const keys = [
      'backgroundColor', 'color', 'boxShadow', 'fontSize', 'fontWeight', 'minHeight', 'lineHeight', 'marginTop',
      'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
      'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor',
      'borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius',
      'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
    ] as const
    return Object.fromEntries(keys.map((key) => [key, s[key]]))
  })
}

async function expectStyle(locator: Locator, spec: StyleSpec): Promise<void> {
  const s = await styleOf(locator)
  const px = (key: string): number => parseFloat(s[key])
  if (spec.bg !== undefined) expect(s.backgroundColor, 'background').toBe(spec.bg)
  if (spec.color !== undefined) expect(s.color, 'color').toBe(spec.color)
  if (spec.shadow !== undefined) expect(visibleShadow(s.boxShadow), 'box-shadow').toBe(spec.shadow)
  if (spec.fontSize !== undefined) expect(px('fontSize'), 'font-size').toBeCloseTo(spec.fontSize, 1)
  if (spec.fontWeight !== undefined) expect(s.fontWeight, 'font-weight').toBe(spec.fontWeight)
  if (spec.minHeight !== undefined) expect(px('minHeight'), 'min-height').toBeCloseTo(spec.minHeight, 1)
  if (spec.lineHeight !== undefined) expect(px('lineHeight'), 'line-height').toBeCloseTo(spec.lineHeight, 1)
  if (spec.marginTop !== undefined) expect(px('marginTop'), 'margin-top').toBeCloseTo(spec.marginTop, 1)
  if (spec.border) {
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
      expect(px(`border${side}Width`), `border-${side}`).toBe(spec.border.width)
      if (spec.border.width > 0) expect(s[`border${side}Color`], `border-${side}-color`).toBe(spec.border.color)
    }
  }
  if (spec.radius !== undefined) {
    for (const corner of ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft']) {
      const value = px(`border${corner}Radius`)
      if (spec.radius === 'pill') expect(value, `radius ${corner}`).toBeGreaterThan(900)
      else expect(value, `radius ${corner}`).toBeCloseTo(spec.radius, 0)
    }
  }
  if (spec.padding) {
    const actual = ['Top', 'Right', 'Bottom', 'Left'].map((side) => px(`padding${side}`))
    spec.padding.forEach((expected, i) => expect(Math.abs(actual[i] - expected), `padding[${i}] ${actual[i]} vs ${expected}`).toBeLessThanOrEqual(1))
  }
}

const section = (page: Page, id: string): Locator => page.locator(`section[aria-labelledby="${id}"]`)

async function openKs(page: Page, url: string, width: number): Promise<void> {
  await page.setViewportSize({ width, height: 900 })
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
}

test.describe('AC1: the kitchen sink is reachable in e2e', () => {
  for (const { url, lang, m } of LOCALES) {
    test(`${url}: 200, one h1, lang, noindex, title, 9 labelled sections`, async ({ page }) => {
      const response = await page.goto(url)
      expect(response?.status()).toBe(200)
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('h1')).toHaveText(m.kitchenSink.title)
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
      await expect(page).toHaveTitle(m.kitchenSink.metaTitle)

      const sections = page.locator('section[aria-labelledby]')
      await expect(sections).toHaveCount(9)
      const expected = Object.values(m.kitchenSink.sections)
      for (let i = 0; i < 9; i++) {
        const labelId = await sections.nth(i).getAttribute('aria-labelledby')
        await expect(page.locator(`[id="${labelId}"]`)).toHaveText(expected[i])
      }
    })
  }
})

test.describe('AC2: nothing links to the kitchen sink', () => {
  test('no <a href> on the 12 real pages points to it', async ({ page }) => {
    for (const url of ALL_URLS) {
      await page.goto(url)
      const hrefs = await page.locator('a[href]').evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''))
      expect(hrefs.filter((href) => href.includes('kitchen-sink')), url).toEqual([])
    }
  })
})

test.describe('AC4: computed styles match the design (1440px, ja)', () => {
  test.beforeEach(async ({ page }) => {
    await openKs(page, KS_URLS[0], 1440)
  })

  test('Button', async ({ page }) => {
    const buttons = section(page, 'ks-button').locator('a, button')
    await expect(buttons).toHaveCount(7)
    const base = { color: C.ink, fontWeight: '700', radius: 'pill' as const }
    // lg primary, lg secondary, md primary, md secondary, sm primary, sm secondary, dark
    await expectStyle(buttons.nth(0), { ...base, bg: C.coral, border: { width: 0, color: C.ink }, fontSize: 18, padding: [15, 26, 15, 26], shadow: shadow(5) })
    await expectStyle(buttons.nth(1), { ...base, bg: C.white, border: { width: 3, color: C.ink }, fontSize: 18, padding: [13, 24, 13, 24], shadow: 'none' })
    await expectStyle(buttons.nth(2), { ...base, bg: C.coral, fontSize: 17, padding: [14, 24, 14, 24], shadow: shadow(4) })
    await expectStyle(buttons.nth(3), { ...base, bg: C.white, border: { width: 3, color: C.ink }, fontSize: 17, padding: [12, 22, 12, 22], shadow: 'none' })
    await expectStyle(buttons.nth(4), { ...base, bg: C.coral, fontSize: 16, padding: [10, 18, 10, 18], shadow: shadow(4) })
    await expectStyle(buttons.nth(5), { ...base, bg: C.white, border: { width: 3, color: C.ink }, fontSize: 16, padding: [8, 16, 8, 16], shadow: 'none' })
    await expectStyle(buttons.nth(6), { color: C.white, fontWeight: '700', radius: 'pill', bg: C.ink, fontSize: 17, padding: [14, 24, 14, 24], shadow: 'none' })
    for (let i = 0; i < 7; i++) {
      await expectStyle(buttons.nth(i), { minHeight: 44 })
      expect(await buttons.nth(i).evaluate((el) => getComputedStyle(el).textDecorationLine)).toBe('none')
    }
  })

  test('Button keeps its text colour on hover', async ({ page }) => {
    const primary = section(page, 'ks-button').locator('a').first()
    await primary.hover()
    expect((await styleOf(primary)).color).toBe(C.ink)
  })

  test('Pill', async ({ page }) => {
    const pills = section(page, 'ks-pill').locator('span')
    await expectStyle(pills.nth(0), { bg: C.blue, color: C.white, fontSize: 13, fontWeight: '700', radius: 'pill', padding: [2, 14, 2, 14] })
    await expectStyle(pills.nth(1), { bg: C.peach, color: C.ink, fontSize: 13, padding: [2, 14, 2, 14] })
    await expectStyle(pills.nth(2), { bg: C.sun, color: C.ink, fontSize: 14, fontWeight: '700', radius: 'pill', padding: [5, 16, 5, 16] })
    await expectStyle(pills.nth(3), { bg: C.mist, fontSize: 14, padding: [5, 16, 5, 16] })
    await expectStyle(pills.nth(4), { bg: C.white, fontSize: 14 })
  })

  test('SectionHeading', async ({ page }) => {
    const root = section(page, 'ks-section-heading').locator('div').first()
    expect(await root.evaluate((el) => getComputedStyle(el).maxWidth)).toBe('760px')
    expect(await root.evaluate((el) => getComputedStyle(el).textAlign)).toBe('center')
    const eyebrow = root.locator('p').first()
    await expectStyle(eyebrow, { color: C.green, fontSize: 14, fontWeight: '700' })
    expect(await eyebrow.evaluate((el) => getComputedStyle(el).letterSpacing)).toBe('1.4px')
    await expectStyle(eyebrow, { marginTop: 0 })
    const heading = root.locator('h2')
    await expectStyle(heading, { fontSize: 40, fontWeight: '700', lineHeight: 56 })
    await expectStyle(root.locator('p').nth(1), { fontSize: 17, color: C.inkSoft, marginTop: 12 })
  })

  test('PageHero', async ({ page }) => {
    const heroes = section(page, 'ks-page-hero').locator('section')
    const withPhoto = heroes.nth(0)
    await expectStyle(withPhoto, { bg: C.mint, padding: [32, 0, 64, 0] })
    const s = await styleOf(withPhoto)
    expect([s.borderTopLeftRadius, s.borderTopRightRadius]).toEqual(['0px', '0px'])
    expect([s.borderBottomLeftRadius, s.borderBottomRightRadius]).toEqual(['64px', '64px'])
    expect(await withPhoto.locator('> div').evaluate((el) => getComputedStyle(el).maxWidth)).toBe('1200px')
    await expectStyle(withPhoto.locator('nav a'), { color: C.blueDeep, fontSize: 14, fontWeight: '700' })
    // The breadcrumb link is a 44px target but the nav keeps the design's 24.5px line.
    expect((await withPhoto.locator('nav a').boundingBox())!.height).toBeGreaterThanOrEqual(43.9)
    expect(Math.abs((await withPhoto.locator('nav').boundingBox())!.height - 24.5)).toBeLessThanOrEqual(1)
    await expectStyle(withPhoto.locator('nav'), { lineHeight: 24.5 })
    await expectStyle(withPhoto.locator('p').first(), { color: C.green, fontSize: 14, fontWeight: '700', lineHeight: 24.5 })
    await expectStyle(withPhoto.locator('h2'), { fontSize: 50, lineHeight: 67.5, fontWeight: '700' })
    await expectStyle(withPhoto.locator('p').nth(1), { fontSize: 18, marginTop: 16, lineHeight: 31.5 })
    await expectStyle(withPhoto.locator('.ph'), { radius: 36, border: { width: 6, color: C.white } })

    const textOnly = heroes.nth(1)
    await expectStyle(textOnly, { bg: C.lavender, padding: [32, 0, 56, 0] })
    expect(await textOnly.locator('> div').evaluate((el) => getComputedStyle(el).maxWidth)).toBe('1000px')
    expect(Math.abs((await textOnly.locator('nav').boundingBox())!.height - 24.5)).toBeLessThanOrEqual(1)
    await expectStyle(textOnly.locator('p').first(), { color: C.purple, marginTop: 22 })
    await expectStyle(textOnly.locator('p').nth(1), { fontSize: 18, marginTop: 14 })
  })

  test('Photo', async ({ page }) => {
    const photos = section(page, 'ks-photo').locator('.ph')
    await expectStyle(photos.nth(0), { radius: 20, fontSize: 13, fontWeight: '700', padding: [14, 14, 14, 14] })
    expect(await photos.nth(0).evaluate((el) => getComputedStyle(el).backgroundImage)).toContain('repeating-linear-gradient')
    await expectStyle(photos.nth(1), { radius: 22, color: rgb('#123e66') })
    await expectStyle(photos.nth(3), { radius: 36 })
  })

  test('FactsStrip', async ({ page }) => {
    const [panel, tiles] = await section(page, 'ks-facts-strip').locator('dl').all()
    await expectStyle(panel, { bg: C.white, border: { width: 3, color: C.ink }, radius: 28, padding: [8, 8, 8, 8], shadow: shadow(6) })
    await expectStyle(panel.locator('> div').first(), { bg: C.cream, radius: 20, padding: [12, 18, 12, 18] })
    await expectStyle(panel.locator('dt').first(), { fontSize: 13, fontWeight: '700', color: C.inkSoft })
    await expectStyle(panel.locator('dd').first(), { fontSize: 17, fontWeight: '700', lineHeight: 24.65 })
    await expectStyle(tiles.locator('> div').first(), { bg: C.white, border: { width: 2, color: C.sand }, radius: 20, padding: [14, 18, 14, 18] })
    await expectStyle(tiles.locator('dd').first(), { fontSize: 16, lineHeight: 24 })
  })

  test('CtaBand', async ({ page }) => {
    const band = section(page, 'ks-cta-band').locator('h2').nth(1).locator('xpath=ancestor::div[2]')
    await expectStyle(band, { bg: C.coral, radius: 40, border: { width: 3, color: C.ink }, shadow: shadow(8), padding: [32, 48, 32, 48] })
    await expectStyle(band.locator('h2'), { fontSize: 30, lineHeight: 43.5, fontWeight: '700' })
    await expectStyle(band.locator('p'), { fontSize: 16, fontWeight: '700', marginTop: 6 })
  })

  test('Tabs (pill)', async ({ page }) => {
    const tabs = section(page, 'ks-tabs').getByRole('tablist').first().getByRole('tab')
    const on = tabs.nth(2)
    await expectStyle(on, { bg: C.blue, color: C.white, border: { width: 3, color: C.ink }, radius: 'pill', padding: [10, 22, 10, 22], minHeight: 48, fontSize: 16, fontWeight: '700', shadow: shadow(4) })
    await expectStyle(tabs.nth(0), { bg: C.white, color: C.ink, shadow: 'none', minHeight: 48 })
    // 16px text keeps the page's 1.75 line height (54px tall, as in the design).
    await expectStyle(on, { lineHeight: 28 })
    const list = section(page, 'ks-tabs').getByRole('tablist').first()
    expect(await list.evaluate((el) => getComputedStyle(el).columnGap)).toBe('10px')
    expect(await list.evaluate((el) => getComputedStyle(el).justifyContent)).toBe('center')
    await expectStyle(section(page, 'ks-tabs').locator('[role="tabpanel"]').nth(2), { bg: C.white, radius: 36, padding: [36, 44, 36, 44] })
  })

  test('Tabs (card)', async ({ page }) => {
    const list = section(page, 'ks-tabs').getByRole('tablist').nth(1)
    const tabs = list.getByRole('tab')
    await expectStyle(tabs.nth(0), { bg: C.white, border: { width: 3, color: C.ink }, radius: 22, shadow: shadow(5), minHeight: 44 })
    await expectStyle(tabs.nth(1), { bg: C.summerTint, border: { width: 3, color: TRANSPARENT }, radius: 22, shadow: 'none' })
    expect(await list.evaluate((el) => getComputedStyle(el).columnGap)).toBe('12px')
    const lines = tabs.nth(0).locator('span span')
    await expectStyle(lines.nth(0), { fontSize: 22, fontWeight: '700' })
    await expectStyle(lines.nth(1), { fontSize: 14, fontWeight: '700' })
    await expectStyle(lines.nth(1), { lineHeight: 18.9 })
    await expectStyle(lines.nth(2), { fontSize: 13, fontWeight: '700', color: C.inkMuted })
    expect(await tabs.nth(0).locator('> span').first().evaluate((el) => getComputedStyle(el).height)).toBe('12px')
    await expectStyle(section(page, 'ks-tabs').locator('[role="tabpanel"]').nth(4), { bg: C.cream, radius: 36, border: { width: 3, color: C.ink } })
  })

  test('Accordion', async ({ page }) => {
    const triggers = section(page, 'ks-accordion').getByRole('button')
    const open = triggers.nth(0).locator('xpath=ancestor::div[1]')
    const closed = triggers.nth(1).locator('xpath=ancestor::div[1]')
    await expectStyle(open, { bg: C.white, radius: 22, border: { width: 3, color: C.ink } })
    await expectStyle(closed, { bg: C.white, radius: 22, border: { width: 3, color: TRANSPARENT } })
    await expectStyle(triggers.nth(0), { padding: [16, 18, 16, 18], minHeight: 56, fontSize: 16, fontWeight: '700', color: C.ink })
    expect(await triggers.nth(0).evaluate((el) => getComputedStyle(el).columnGap)).toBe('12px')
    const q = triggers.nth(0).locator('span').first()
    await expectStyle(q, { bg: C.sky })
    expect(await q.boundingBox()).toMatchObject({ width: 32, height: 32 })
    await expectStyle(triggers.nth(0).locator('span').last(), { fontSize: 22 })
    const panel = open.locator('> div')
    await expectStyle(panel, { padding: [0, 18, 18, 18], fontSize: 16 })
  })
})

test.describe('AC6: responsive layout', () => {
  test('375px: no horizontal scroll, stacked layouts', async ({ page }) => {
    for (const url of KS_URLS) {
      await openKs(page, url, 375)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), url).toBe(true)
    }
    await openKs(page, KS_URLS[0], 375)
    const cols = gridColumns
    const [panel, tiles] = await section(page, 'ks-facts-strip').locator('dl').all()
    expect(await cols(panel)).toBe(1)
    expect(await cols(tiles)).toBe(1)
    expect(await cols(section(page, 'ks-tabs').getByRole('tablist').nth(1))).toBe(1)

    const band = section(page, 'ks-cta-band').locator('h2').nth(1).locator('xpath=ancestor::div[2]')
    const text = await band.locator('> div').first().boundingBox()
    const actions = await band.locator('> div').nth(1).boundingBox()
    expect(actions!.y).toBeGreaterThan(text!.y + text!.height - 1)

    const hero = section(page, 'ks-page-hero').locator('section').first()
    const heroText = await hero.locator('h2').boundingBox()
    const heroPhoto = await hero.locator('.ph').boundingBox()
    expect(heroPhoto!.y).toBeGreaterThan(heroText!.y + heroText!.height)
  })

  test('1440px: 4 columns, side by side', async ({ page }) => {
    await openKs(page, KS_URLS[0], 1440)
    const cols = gridColumns
    const [panel] = await section(page, 'ks-facts-strip').locator('dl').all()
    expect(await cols(panel)).toBe(4)
    expect(await cols(section(page, 'ks-tabs').getByRole('tablist').nth(1))).toBe(4)

    const band = section(page, 'ks-cta-band').locator('h2').nth(1).locator('xpath=ancestor::div[2]')
    const text = await band.locator('> div').first().boundingBox()
    const actions = await band.locator('> div').nth(1).boundingBox()
    expect(actions!.x).toBeGreaterThan(text!.x + 100)
    expect(Math.abs(actions!.y + actions!.height / 2 - (text!.y + text!.height / 2))).toBeLessThan(40)

    const hero = section(page, 'ks-page-hero').locator('section').first()
    const heroText = await hero.locator('h2').boundingBox()
    const heroPhoto = await hero.locator('.ph').boundingBox()
    expect(heroPhoto!.x).toBeGreaterThan(heroText!.x + heroText!.width - 1)
  })
})

test.describe('AC8: Photo', () => {
  test('placeholder shows the caption; src renders next/image', async ({ page }) => {
    await openKs(page, KS_URLS[0], 1440)
    const photos = section(page, 'ks-photo')
    const placeholders = photos.locator('.ph')
    await expect(placeholders).toHaveCount(4)
    await expect(placeholders.nth(0)).toHaveText(ja.home.photoHero)
    await expect(placeholders.nth(0).locator('img')).toHaveCount(0)
    await expect(placeholders.nth(1)).toHaveClass(/ph-blue/)
    await expect(placeholders.nth(2)).toHaveClass(/ph-pink/)
    expect(await placeholders.nth(0).getAttribute('class')).not.toMatch(/ph-(blue|pink|green|purple)/)

    const img = photos.locator('img')
    await expect(img).toHaveCount(1)
    await expect(img).toHaveAttribute('alt', ja.kitchenSink.logoAlt)
    await expect(img).toHaveAttribute('loading', 'lazy')
    expect(await img.getAttribute('sizes')).toBeTruthy()
    expect(await img.evaluate((el) => getComputedStyle(el).objectFit)).toBe('cover')
  })
})

test.describe('AC9: Tabs markup', () => {
  for (const { url, m } of LOCALES) {
    test(`${url}: roles, aria links, tabindex, hidden panels`, async ({ page }) => {
      await openKs(page, url, 1440)
      const lists = section(page, 'ks-tabs').getByRole('tablist')
      await expect(lists).toHaveCount(2)
      await expect(lists.nth(0)).toHaveAttribute('aria-label', m.curriculum.ageTitle)
      await expect(lists.nth(1)).toHaveAttribute('aria-label', m.curriculum.yearTitle)
      for (const [listIndex, selectedIndex] of [[0, 2], [1, 0]] as const) {
        const tabs = lists.nth(listIndex).getByRole('tab')
        const count = await tabs.count()
        expect(count).toBe(4)
        for (let i = 0; i < count; i++) {
          const tab = tabs.nth(i)
          await expect(tab).toHaveAttribute('type', 'button')
          await expect(tab).toHaveAttribute('aria-selected', i === selectedIndex ? 'true' : 'false')
          await expect(tab).toHaveAttribute('tabindex', i === selectedIndex ? '0' : '-1')
          const tabId = await tab.getAttribute('id')
          const panelId = await tab.getAttribute('aria-controls')
          const panel = page.locator(`[id="${panelId}"]`)
          await expect(panel).toHaveAttribute('role', 'tabpanel')
          await expect(panel).toHaveAttribute('aria-labelledby', tabId!)
          await expect(panel).toHaveAttribute('tabindex', '0')
          if (i === selectedIndex) await expect(panel).not.toHaveAttribute('hidden', /.*/)
          else await expect(panel).toHaveAttribute('hidden', '')
        }
      }
    })
  }

  test('server HTML (JS off) already shows defaultIndex selected', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto(KS_URLS[0])
    const lists = section(page, 'ks-tabs').getByRole('tablist')
    await expect(lists.nth(0).getByRole('tab').nth(2)).toHaveAttribute('aria-selected', 'true')
    await expect(lists.nth(1).getByRole('tab').nth(0)).toHaveAttribute('aria-selected', 'true')
    await context.close()
  })
})

/** Asserts focus, selection and which panel is visible for one tablist. */
async function expectTabState(page: Page, list: Locator, index: number): Promise<void> {
  const tabs = list.getByRole('tab')
  const count = await tabs.count()
  for (let i = 0; i < count; i++) {
    await expect(tabs.nth(i)).toHaveAttribute('aria-selected', i === index ? 'true' : 'false')
    const panel = page.locator(`[id="${await tabs.nth(i).getAttribute('aria-controls')}"]`)
    if (i === index) await expect(panel).toBeVisible()
    else await expect(panel).toBeHidden()
  }
  await expect(tabs.nth(index)).toBeFocused()
}

test.describe('AC10: Tabs keyboard', () => {
  for (const width of WIDTHS) {
    for (const [name, listIndex, start] of [['pill', 0, 2], ['card', 1, 0]] as const) {
      test(`${name} tabs at ${width}px`, async ({ page }) => {
        await openKs(page, KS_URLS[0], width)
        const list = section(page, 'ks-tabs').getByRole('tablist').nth(listIndex)
        const tabs = list.getByRole('tab')
        const count = await tabs.count()

        await tabs.nth(start).focus()
        await expectTabState(page, list, start)
        // Move focus off and back with Tab/Shift+Tab: focus lands on the selected tab.
        await page.keyboard.press('Shift+Tab')
        await page.keyboard.press('Tab')
        await expectTabState(page, list, start)

        const wrapStart = (start + 1) % count
        await page.keyboard.press('ArrowRight')
        await expectTabState(page, list, wrapStart)
        await page.keyboard.press('End')
        await expectTabState(page, list, count - 1)
        await page.keyboard.press('ArrowRight') // last -> first
        await expectTabState(page, list, 0)
        await page.keyboard.press('ArrowLeft') // first -> last
        await expectTabState(page, list, count - 1)
        await page.keyboard.press('ArrowUp')
        await expectTabState(page, list, count - 2)
        await page.keyboard.press('ArrowDown')
        await expectTabState(page, list, count - 1)
        await page.keyboard.press('Home')
        await expectTabState(page, list, 0)

        // Tab from the tablist moves focus to the visible panel.
        await page.keyboard.press('Tab')
        const panel = page.locator(`[id="${await tabs.nth(0).getAttribute('aria-controls')}"]`)
        await expect(panel).toBeFocused()

        // Clicking a tab selects it.
        await tabs.nth(1).click()
        await expectTabState(page, list, 1)
      })
    }
  }
})

test.describe('AC12: Accordion markup', () => {
  for (const { url, m } of LOCALES) {
    test(`${url}: heading, aria-expanded, aria-controls, hidden panels`, async ({ page }) => {
      await openKs(page, url, 1440)
      const items = m.faq.cats[0].items
      const triggers = section(page, 'ks-accordion').getByRole('button')
      await expect(triggers).toHaveCount(items.length)
      for (let i = 0; i < items.length; i++) {
        const trigger = triggers.nth(i)
        await expect(trigger).toHaveAttribute('type', 'button')
        expect(await trigger.evaluate((el) => el.parentElement?.tagName)).toBe('H3')
        const expanded = i === 0
        await expect(trigger).toHaveAttribute('aria-expanded', String(expanded))
        const panel = page.locator(`[id="${await trigger.getAttribute('aria-controls')}"]`)
        await expect(panel).toHaveCount(1)
        if (expanded) await expect(panel).not.toHaveAttribute('hidden', /.*/)
        else await expect(panel).toHaveAttribute('hidden', '')
        await expect(trigger.locator('> span').first()).toHaveAttribute('aria-hidden', 'true')
        await expect(trigger.locator('> span').last()).toHaveAttribute('aria-hidden', 'true')
        await expect(trigger.locator('> span').nth(1)).toHaveText(items[i].q)
      }
    })
  }
})

test.describe('AC13: Accordion keyboard', () => {
  test('Enter opens, Space closes, several can be open, focus stays', async ({ page }) => {
    await openKs(page, KS_URLS[0], 1440)
    const triggers = section(page, 'ks-accordion').getByRole('button')
    await expect(triggers.nth(0)).toHaveAttribute('aria-expanded', 'true')

    await triggers.nth(0).focus()
    await page.keyboard.press('Tab')
    await expect(triggers.nth(1)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(triggers.nth(1)).toHaveAttribute('aria-expanded', 'true')
    await expect(triggers.nth(0)).toHaveAttribute('aria-expanded', 'true')
    await expect(triggers.nth(1)).toBeFocused()

    const outline = await triggers.nth(1).evaluate((el) => {
      const s = getComputedStyle(el)
      return [s.outlineStyle, s.outlineWidth]
    })
    expect(outline).toEqual(['solid', '3px'])

    await page.keyboard.press('Space')
    await expect(triggers.nth(1)).toHaveAttribute('aria-expanded', 'false')
    await expect(triggers.nth(1)).toBeFocused()
    await expect(triggers.nth(0)).toHaveAttribute('aria-expanded', 'true')

    // Tab order follows the DOM: each trigger in turn.
    await page.keyboard.press('Tab')
    await expect(triggers.nth(2)).toBeFocused()
  })
})

test.describe('AC14: axe reports no violations (any impact)', () => {
  for (const url of KS_URLS) {
    for (const width of WIDTHS) {
      test(`${url} at ${width}px, before and after interaction`, async ({ page }) => {
        await openKs(page, url, width)
        const violations = async (): Promise<string[]> =>
          (await new AxeBuilder({ page }).analyze()).violations.map(
            (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html.slice(0, 160)).join(' | ')}`,
          )
        expect(await violations()).toEqual([])

        await section(page, 'ks-tabs').getByRole('tablist').first().getByRole('tab').last().click()
        const triggers = section(page, 'ks-accordion').getByRole('button')
        const count = await triggers.count()
        for (let i = 0; i < count; i++) {
          if ((await triggers.nth(i).getAttribute('aria-expanded')) === 'false') await triggers.nth(i).click()
        }
        expect(await violations()).toEqual([])
      })
    }
  }
})

test.describe('AC15: no CSP violations', () => {
  for (const url of KS_URLS) {
    test(`${url}: console is free of CSP messages, also after using Tabs and Accordion`, async ({ page }) => {
      const csp: string[] = []
      const onConsole = (msg: ConsoleMessage): void => {
        if (/Content[- ]Security[- ]Policy/i.test(msg.text())) csp.push(msg.text())
      }
      page.on('console', onConsole)
      await openKs(page, url, 1440)
      await section(page, 'ks-tabs').getByRole('tablist').first().getByRole('tab').first().click()
      await section(page, 'ks-tabs').getByRole('tablist').nth(1).getByRole('tab').nth(2).click()
      await section(page, 'ks-accordion').getByRole('button').nth(1).click()
      await page.waitForTimeout(300)
      expect(csp).toEqual([])
    })
  }
})

test.describe('AC16: heading order', () => {
  for (const { url, m } of LOCALES) {
    test(`${url}: no skipped levels, one h1, two distinct breadcrumbs`, async ({ page }) => {
      await openKs(page, url, 1440)
      const main = page.locator('main')
      const levels = await main.locator('h1, h2, h3, h4, h5, h6').evaluateAll((hs) => hs.map((h) => Number(h.tagName[1])))
      expect(levels[0]).toBe(1)
      expect(levels.filter((l) => l === 1)).toHaveLength(1)
      levels.forEach((level, i) => {
        if (i > 0) expect(level - levels[i - 1], `heading ${i}`).toBeLessThanOrEqual(1)
      })

      const hero = section(page, 'ks-page-hero')
      await expect(hero.locator('h1')).toHaveCount(0)
      await expect(hero.locator('section h2')).toHaveCount(2)
      const labels = await hero.locator('nav').evaluateAll((navs) => navs.map((n) => n.getAttribute('aria-label')))
      expect(labels).toEqual([m.teachers.crumbLabel, m.kitchenSink.crumbLabelAlt])
      expect(new Set(labels).size).toBe(2)
    })
  }
})
