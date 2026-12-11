import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'
import en from '../messages/en.json'
import ja from '../messages/ja.json'

const BASE = 'http://localhost:3000'
const LOCALES = [
  { url: '/how-it-works', prefix: '', lang: 'ja', m: ja.how, nav: ja.header.nav },
  { url: '/en/how-it-works', prefix: '/en', lang: 'en', m: en.how, nav: en.header.nav },
] as const

const px = (value: string): number => Number.parseFloat(value)

async function open(page: Page, url: string, width = 1440, height = 900): Promise<void> {
  await page.setViewportSize({ width, height })
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
}

const sections = (page: Page): Locator => page.locator('#main > section')

type Styles = Record<string, string>
async function styles(locator: Locator, props: readonly string[]): Promise<Styles> {
  return locator.first().evaluate(
    (el, names) => {
      const s = getComputedStyle(el)
      return Object.fromEntries(names.map((n) => [n, s.getPropertyValue(n)]))
    },
    [...props],
  )
}

/** Font size and line height (px) of the first match, ±1px on the line height. */
async function expectType(locator: Locator, size: number, lineHeight: number, label: string): Promise<void> {
  const s = await styles(locator, ['font-size', 'line-height'])
  expect(px(s['font-size']), `${label} font-size`).toBeCloseTo(size, 0)
  expect(Math.abs(px(s['line-height']) - lineHeight), `${label} line-height ${s['line-height']}`).toBeLessThanOrEqual(1)
}

async function expectPx(locator: Locator, prop: string, value: number, label: string): Promise<void> {
  expect(px((await styles(locator, [prop]))[prop]), `${label} ${prop}`).toBeCloseTo(value, 0)
}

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
      const label = nav.find((n) => n.key === 'how')?.label ?? ''
      await page.setViewportSize({ width: 1440, height: 900 })
      await expect(page.locator('header a[aria-current="page"]:visible')).toContainText(label)
    })
  }

  test('/ja/how-it-works redirects', async ({ page }) => {
    await page.goto('/ja/how-it-works')
    await expect(page).toHaveURL(`${BASE}/how-it-works`)
  })
})

test.describe('AC2: sections in order, labelled', () => {
  for (const { url, m } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url)
      const all = sections(page)
      // Hero, Steps, Trial, Day, Pricing, Band.
      await expect(all).toHaveCount(6)
      for (let i = 0; i < 6; i++) {
        const labelledby = await all.nth(i).getAttribute('aria-labelledby')
        expect(labelledby, `section ${i}`).toBeTruthy()
        const tag = await all.nth(i).locator(`#${labelledby}`).evaluate((el) => el.tagName)
        expect(['H1', 'H2']).toContain(tag)
      }
      await expect(all.nth(1).locator('ol > li')).toHaveCount(m.steps.length)
      await expect(all.nth(2).locator('dt')).toHaveCount(m.trial.length)
      await expect(all.nth(3)).toHaveAttribute('id', 'day')
      await expect(all.nth(3).locator('ol > li')).toHaveCount(m.day.length)
      await expect(all.nth(4)).toHaveAttribute('id', 'price')
      await expect(all.nth(4).locator('dt')).toHaveCount(m.contract.length)
    })
  }
})

test.describe('AC3: headings', () => {
  for (const { url, m } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url)
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('#main h2')).toHaveText([
        m.stepsTitle,
        m.trialTitle,
        m.dayTitle,
        m.priceTitle,
        m.bandTitle,
      ])
      await expect(page.locator('#main h3')).toHaveText([
        ...m.steps.map((s) => s.t),
        m.roleTeacher,
        m.roleSchool,
        m.contractTitle,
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
        m.stepsTitle,
        m.stepsLead,
        ...m.steps.flatMap((s) => [s.t, s.d, ...s.points]),
        m.trialTitle,
        m.trialLead,
        m.trialPhoto,
        ...m.trial.flatMap((r) => [r.k, r.v]),
        m.dayEyebrow,
        m.dayTitle,
        m.dayLead,
        ...m.day.flatMap((d) => [d.time, d.what, d.note]),
        m.roleTeacher,
        ...m.teacherDoes,
        m.roleSchool,
        ...m.schoolDoes,
        m.dayNote,
        m.priceEyebrow,
        m.priceTitle,
        m.priceLead,
        m.priceFactorsLabel,
        ...m.priceFactors,
        m.priceBig,
        m.priceNote,
        m.priceBtn,
        m.includedLabel,
        ...m.priceList,
        m.contractTitle,
        ...m.contract.flatMap((r) => [r.k, r.v]),
        `${m.faqLink}→`,
        m.bandTitle,
        m.bandLead,
        m.ctaTrial,
        m.ctaDoc,
      ]
      for (const text of strings) expect(texts.has(text), text).toBe(true)
      await expect(main.locator('nav')).toHaveAttribute('aria-label', m.crumbLabel)
      await expect(page.locator('body')).not.toContainText(/\bhow\.[A-Za-z]/)
      const bracketed = [m.stepsLead, m.bandLead, ...m.contract.map((r) => r.v)]
      expect(bracketed.every((s) => /\[.+?\]/.test(s))).toBe(true)
      const all = (await main.textContent()) ?? ''
      for (const banned of ['念法', 'Nenpo', 'Ninpo']) expect(all).not.toContain(banned)
    })
  }

  test('English eyebrows carry lang="en" on the Japanese page', async ({ page }) => {
    await open(page, '/how-it-works')
    for (const eyebrow of [ja.how.eyebrow, ja.how.dayEyebrow, ja.how.priceEyebrow]) {
      await expect(page.locator('#main p[lang="en"]', { hasText: eyebrow })).toHaveCount(1)
    }
  })
})

test.describe('AC6: links', () => {
  for (const { url, prefix } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url)
      const hrefs = await page.locator('#main a').evaluateAll((els) => els.map((el) => el.getAttribute('href')))
      expect(hrefs).toEqual([
        prefix || '/',
        `${prefix}/contact?type=trial`,
        `${prefix}/contact?type=pricing`,
        `${prefix}/faq`,
        `${prefix}/contact?type=trial`,
        `${prefix}/contact?type=brochure`,
      ])
    })
  }
})

test('AC7: computed styles at 1440', async ({ page }) => {
  await open(page, '/how-it-works')
  const all = sections(page)

  // Hero
  await expect(all.nth(0)).toHaveCSS('background-color', 'rgb(255, 227, 236)')

  // Steps
  const steps = all.nth(1)
  await expectPx(steps, 'padding-top', 80, 'steps')
  await expectPx(steps.locator('> div'), 'max-width', 1120, 'steps container')
  const step = steps.locator('ol > li').first()
  await expectPx(step, 'border-top-left-radius', 30, 'step')
  await expectPx(step, 'border-top-width', 3, 'step')
  await expectPx(step, 'padding-top', 26, 'step')
  await expectPx(step, 'padding-left', 28, 'step')
  await expect(step).toHaveCSS('box-shadow', /rgb\(35, 38, 74\) 0px 6px 0px 0px$/)
  await expectType(step.locator('[aria-hidden="true"]'), 52, 52, 'step number')
  await expect(step.locator('[aria-hidden="true"]')).toHaveCSS('color', 'rgb(194, 54, 26)')
  await expectType(step.locator('h3'), 22, 38.5, 'step h3')
  await expectType(step.locator('p'), 16, 28, 'step d')
  await expectType(step.locator('ul'), 15, 26.25, 'step points')
  const stepsCta = steps.locator('a')
  await expectType(stepsCta, 18, 31.5, 'steps CTA')
  await expectPx(stepsCta, 'border-top-width', 3, 'steps CTA')
  await expectPx(stepsCta, 'padding-left', 28, 'steps CTA')
  await expectPx(stepsCta, 'padding-top', 15, 'steps CTA')
  await expect(stepsCta).toHaveCSS('box-shadow', /rgb\(35, 38, 74\) 0px 5px 0px 0px$/)

  // Trial
  const trial = all.nth(2)
  await expect(trial).toHaveCSS('background-color', 'rgb(255, 226, 122)')
  await expectPx(trial, 'border-top-left-radius', 64, 'trial')
  await expectPx(trial, 'padding-top', 80, 'trial')
  await expectType(trial.locator('dl').locator('xpath=preceding-sibling::p[1]'), 17, 29.75, 'trial lead')
  await expectPx(trial.locator('dl'), 'border-top-left-radius', 24, 'trial dl')
  await expectPx(trial.locator('dl > div'), 'border-top-left-radius', 16, 'trial row')
  await expectPx(trial.locator('dt'), 'width', 110, 'trial dt')
  await expectPx(trial.locator('.ph'), 'border-top-left-radius', 32, 'trial photo')

  // Day
  const day = all.nth(3)
  await expectPx(day, 'padding-top', 84, 'day')
  const timetable = day.locator('ol')
  await expectPx(timetable, 'border-top-left-radius', 32, 'timetable')
  await expectPx(timetable, 'padding-top', 24, 'timetable')
  const row = timetable.locator('li')
  await expectPx(row, 'border-top-left-radius', 18, 'timetable row')
  await expectPx(row, 'padding-top', 12, 'timetable row')
  await expectType(row.locator('> span').first(), 18, 31.5, 'time')
  await expectType(row.locator('> span:nth-child(2) > span').first(), 16, 22.4, 'what')
  await expectType(row.locator('> span:nth-child(2) > span').nth(1), 14, 19.6, 'note')
  await expect(row.nth(2)).toHaveCSS('background-color', 'rgb(255, 241, 184)')
  const roles = day.locator('h3')
  await expectType(roles, 19, 33.25, 'role h3')
  await expectPx(roles.first().locator('..'), 'border-top-left-radius', 28, 'role card')
  await expectPx(roles.first().locator('..'), 'padding-top', 24, 'role card')
  await expectType(day.locator('> div > p').last(), 14, 24.5, 'day note')

  // Pricing
  const price = all.nth(4)
  await expect(price).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await expectPx(price, 'border-top-left-radius', 64, 'price')
  const box = price.locator('.bg-pink')
  await expectPx(box, 'border-top-left-radius', 40, 'price box')
  await expectPx(box, 'padding-top', 36, 'price box')
  await expectPx(box, 'padding-left', 52, 'price box')
  const card = box.locator('> div').first()
  await expectPx(card, 'border-top-left-radius', 30, 'price card')
  await expectPx(card, 'padding-top', 28, 'price card')
  await expectType(card.locator('p').nth(1), 26, 37.7, 'price big')
  await expect(card.locator('p').nth(1)).toHaveCSS('color', 'rgb(165, 31, 71)')
  const priceBtn = card.locator('a')
  await expectType(priceBtn, 16, 28, 'price button')
  await expectPx(priceBtn, 'padding-left', 24, 'price button')
  await expectPx(priceBtn, 'padding-top', 13, 'price button')
  const included = box.locator('> div').nth(1).locator('li')
  await expectPx(included, 'border-top-left-radius', 18, 'included row')
  await expectPx(included, 'padding-left', 18, 'included row')
  await expectType(price.locator('h3'), 24, 42, 'contract h3')
  await expectPx(price.locator('h3'), 'margin-top', 56, 'contract h3')
  const contract = price.locator('dl')
  await expectPx(contract, 'max-width', 900, 'contract dl')
  await expectPx(contract.locator('> div'), 'padding-top', 14, 'contract row')
  await expectPx(contract.locator('dt'), 'width', 160, 'contract dt')

  // Band
  const band = all.nth(5)
  await expectPx(band, 'padding-top', 24, 'band')
  await expectPx(band, 'padding-bottom', 88, 'band')
  await expect(band).toHaveCSS('background-color', 'rgb(255, 255, 255)')
})

test.describe('AC9: responsive', () => {
  for (const { url } of LOCALES) {
    for (const width of [375, 768, 1024, 1440]) {
      test(`${url} at ${width}: no horizontal scroll`, async ({ page }) => {
        await open(page, url, width, 900)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
      })
    }
  }

  const box = async (locator: Locator) => (await locator.first().boundingBox())!

  test('375: stacked', async ({ page }) => {
    await open(page, '/how-it-works', 375, 800)
    const all = sections(page)
    const step = all.nth(1).locator('ol > li').first()
    expect((await box(step.locator('h3'))).y).toBeGreaterThan((await box(step.locator('[aria-hidden]'))).y + 40)
    expect((await box(all.nth(2).locator('h2'))).y).toBeGreaterThan((await box(all.nth(2).locator('.ph'))).y)
    expect((await box(all.nth(3).locator('h3'))).y).toBeGreaterThan((await box(all.nth(3).locator('ol'))).y)
    const priceBox = all.nth(4).locator('.bg-pink > div')
    expect((await box(priceBox.nth(1))).y).toBeGreaterThan((await box(priceBox.nth(0))).y)
  })

  test('1440: side by side', async ({ page }) => {
    await open(page, '/how-it-works', 1440)
    const all = sections(page)
    expect((await box(all.nth(2).locator('h2'))).x).toBeGreaterThan((await box(all.nth(2).locator('.ph'))).x + 300)
    const roles = all.nth(3).locator('h3')
    expect((await box(roles.nth(0))).x).toBeGreaterThan((await box(all.nth(3).locator('ol'))).x + 300)
    expect((await box(roles.nth(1))).x).toBeGreaterThan((await box(roles.nth(0))).x + 200)
    const priceBox = all.nth(4).locator('.bg-pink > div')
    expect((await box(priceBox.nth(1))).x).toBeGreaterThan((await box(priceBox.nth(0))).x + 300)
  })
})

test.describe('AC10: axe finds no violations', () => {
  for (const { url } of LOCALES) {
    for (const width of [375, 1440]) {
      test(`${url} at ${width}px`, async ({ page }) => {
        await open(page, url, width, 900)
        const violations = (await new AxeBuilder({ page }).analyze()).violations.map(
          (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html.slice(0, 160)).join(' | ')}`,
        )
        expect(violations).toEqual([])
      })
    }
  }
})

test.describe('AC11: metadata', () => {
  for (const { url, prefix, m } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url)
      await expect(page).toHaveTitle(m.metaTitle)
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', m.metaDescription)
      const hrefOf = async (selector: string): Promise<string> =>
        new URL((await page.locator(selector).getAttribute('href')) ?? '').href
      expect(await hrefOf('link[rel="canonical"]')).toBe(`${BASE}${prefix}/how-it-works`)
      expect(await hrefOf('link[rel="alternate"][hreflang="ja"]')).toBe(`${BASE}/how-it-works`)
      expect(await hrefOf('link[rel="alternate"][hreflang="en"]')).toBe(`${BASE}/en/how-it-works`)
      expect(await hrefOf('link[rel="alternate"][hreflang="x-default"]')).toBe(`${BASE}/how-it-works`)
    })
  }
})

test.describe('AC12: keyboard', () => {
  for (const { url, prefix } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url, 1440, 900)
      const expected = [
        prefix || '/',
        `${prefix}/contact?type=trial`,
        `${prefix}/contact?type=pricing`,
        `${prefix}/faq`,
        `${prefix}/contact?type=trial`,
        `${prefix}/contact?type=brochure`,
      ]
      const seen: string[] = []
      for (let i = 0; i < 80 && seen.length < expected.length; i++) {
        await page.keyboard.press('Tab')
        const info = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement
          const s = getComputedStyle(el)
          return {
            href: el.getAttribute('href') ?? el.tagName,
            inMain: !!el.closest('#main'),
            outline: `${s.outlineStyle} ${s.outlineWidth}`,
          }
        })
        if (info.inMain) {
          expect(info.outline, info.href).toBe('solid 3px')
          seen.push(info.href)
        }
      }
      expect(seen).toEqual(expected)
      // Back to the steps CTA, then Enter.
      await page.locator('#main section').nth(1).locator('a').focus()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(`${BASE}${prefix}/contact?type=trial`)
    })
  }

  test('decorations are hidden from assistive tech', async ({ page }) => {
    await open(page, '/how-it-works')
    const all = sections(page)
    await expect(all.nth(1).locator('ol > li > [aria-hidden="true"]')).toHaveCount(3)
    await expect(all.nth(4).locator('li [aria-hidden="true"]')).toHaveCount(ja.how.priceFactors.length + ja.how.priceList.length)
    expect(await page.locator('#main [aria-hidden="true"] :is(a, button, input, [tabindex])').count()).toBe(0)
  })
})

test.describe('AC13: targets ≥ 44px', () => {
  for (const { url } of LOCALES) {
    for (const width of [375, 1440]) {
      test(`${url} at ${width}`, async ({ page }) => {
        await open(page, url, width, 900)
        const heights = await page
          .locator('#main a')
          .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))
        expect(heights.length).toBe(6)
        for (const h of heights) expect(h).toBeGreaterThanOrEqual(44)
      })
    }
  }
})
