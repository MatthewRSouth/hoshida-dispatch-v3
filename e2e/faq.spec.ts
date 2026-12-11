import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'
import en from '../messages/en.json'
import ja from '../messages/ja.json'

const BASE = 'http://localhost:3000'
const LOCALES = [
  { url: '/faq', prefix: '', lang: 'ja', m: ja.faq, nav: ja.header.nav },
  { url: '/en/faq', prefix: '/en', lang: 'en', m: en.faq, nav: en.header.nav },
] as const

const px = (value: string): number => Number.parseFloat(value)

async function open(page: Page, url: string, width = 1440, height = 900): Promise<void> {
  await page.setViewportSize({ width, height })
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
}

const chips = (page: Page): Locator => page.locator('#main [role="group"] button')
const topics = (page: Page): Locator => page.locator('#main section[aria-labelledby^="faq-cat-"]')
const questions = (root: Locator | Page): Locator => root.locator('h3 > button')
const moreBox = (page: Page): Locator => page.locator('#faq-more-title').locator('xpath=../..')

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

async function expectType(locator: Locator, size: number, lineHeight: number, label: string): Promise<void> {
  const s = await styles(locator, ['font-size', 'line-height'])
  expect(px(s['font-size']), `${label} font-size`).toBeCloseTo(size, 0)
  expect(Math.abs(px(s['line-height']) - lineHeight), `${label} line-height ${s['line-height']}`).toBeLessThanOrEqual(1)
}

async function expectPx(locator: Locator, prop: string, value: number, label: string): Promise<void> {
  expect(px((await styles(locator, [prop]))[prop]), `${label} ${prop}`).toBeCloseTo(value, 0)
}

async function textsIn(root: Locator): Promise<Set<string>> {
  return new Set(
    (await root.locator('*').evaluateAll((els) => els.map((el) => (el.textContent ?? '').trim()))).filter(Boolean),
  )
}

/** Opens every question so every answer is visible. */
async function openAll(page: Page): Promise<void> {
  const buttons = questions(page)
  const count = await buttons.count()
  for (let i = 0; i < count; i++) {
    if ((await buttons.nth(i).getAttribute('aria-expanded')) === 'false') await buttons.nth(i).click()
  }
}

test.describe('AC1: route', () => {
  for (const { url, lang, m, nav } of LOCALES) {
    test(url, async ({ page }) => {
      const res = await page.goto(url)
      expect(res?.status()).toBe(200)
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(page.locator('#main h1')).toHaveText(m.title)
      const label = nav.find((n) => n.key === 'faq')?.label ?? ''
      await page.setViewportSize({ width: 1440, height: 900 })
      await expect(page.locator('header a[aria-current="page"]:visible')).toContainText(label)
    })
  }

  test('/ja/faq redirects', async ({ page }) => {
    await page.goto('/ja/faq')
    await expect(page).toHaveURL(`${BASE}/faq`)
  })

  test('the How it works FAQ link lands here', async ({ page }) => {
    await open(page, '/how-it-works')
    await page.locator('#main a[href="/faq"]').click()
    await expect(page).toHaveURL(`${BASE}/faq`)
    await expect(page.locator('h1')).toHaveText(ja.faq.title)
  })
})

test.describe('AC2 + AC3: structure and headings', () => {
  for (const { url, m } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url)
      const hero = page.locator('#main > section')
      await expect(hero).toHaveCount(1)
      await expect(hero).toHaveAttribute('aria-labelledby', 'faq-hero-title')
      await expect(topics(page)).toHaveCount(m.cats.length)
      for (let i = 0; i < m.cats.length; i++) {
        await expect(topics(page).nth(i).locator(`#faq-cat-${i}`)).toHaveText(m.cats[i].title)
        await expect(questions(topics(page).nth(i))).toHaveCount(m.cats[i].items.length)
      }
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('#main h2')).toHaveText([...m.cats.map((c) => c.title), m.moreTitle])
      await expect(page.locator('#main h3 > button > span:nth-child(2)')).toHaveText(m.cats.flatMap((c) => c.items.map((it) => it.q)))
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
      await openAll(page)
      const main = page.locator('#main')
      const texts = await textsIn(main)
      const strings: string[] = [
        m.home,
        m.crumb,
        m.eyebrow,
        m.title,
        m.lead,
        m.all,
        ...m.cats.flatMap((c) => [c.title, ...c.items.flatMap((it) => [it.q, it.a])]),
        m.moreTitle,
        m.moreLead,
        m.phone,
        m.contact,
      ]
      for (const text of strings) expect(texts.has(text), text).toBe(true)
      await expect(main.locator('nav')).toHaveAttribute('aria-label', m.crumbLabel)
      await expect(main.locator('[role="group"]')).toHaveAttribute('aria-label', m.filterLabel)
      await expect(page.locator('body')).not.toContainText(/\bfaq\.[A-Za-z]/)
      await expect(main).toContainText('[')
      const all = (await main.textContent()) ?? ''
      for (const banned of ['念法', 'Nenpo', 'Ninpo']) expect(all).not.toContain(banned)
    })
  }

  test('the English eyebrow carries lang="en" on the Japanese page', async ({ page }) => {
    await open(page, '/faq')
    await expect(page.locator('#main p[lang="en"]', { hasText: ja.faq.eyebrow })).toHaveCount(1)
  })
})

test.describe('AC6: links', () => {
  for (const { url, prefix } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url)
      const hrefs = await page.locator('#main a').evaluateAll((els) => els.map((el) => el.getAttribute('href')))
      expect(hrefs).toEqual([prefix || '/', 'tel:07018777490', `${prefix}/contact?type=other`])
    })
  }
})

test.describe('AC7: filter chips', () => {
  test('all is pressed first; a topic chip shows only that topic; all brings everything back', async ({ page }) => {
    await open(page, '/faq')
    const m = ja.faq
    await expect(chips(page)).toHaveText([m.all, ...m.cats.map((c) => c.title)])
    for (const type of await chips(page).evaluateAll((els) => els.map((el) => el.getAttribute('type')))) expect(type).toBe('button')
    await expect(chips(page).nth(0)).toHaveAttribute('aria-pressed', 'true')
    for (let i = 1; i < m.cats.length + 1; i++) await expect(chips(page).nth(i)).toHaveAttribute('aria-pressed', 'false')
    for (let i = 0; i < m.cats.length; i++) await expect(topics(page).nth(i)).toBeVisible()

    await chips(page).nth(3).click()
    await expect(chips(page).nth(3)).toHaveAttribute('aria-pressed', 'true')
    await expect(chips(page).nth(0)).toHaveAttribute('aria-pressed', 'false')
    for (let i = 0; i < m.cats.length; i++) {
      if (i === 2) await expect(topics(page).nth(i)).toBeVisible()
      else await expect(topics(page).nth(i)).toBeHidden()
    }
    // Filtered-out topics stay in the DOM.
    await expect(topics(page)).toHaveCount(m.cats.length)

    await chips(page).nth(0).click()
    for (let i = 0; i < m.cats.length; i++) await expect(topics(page).nth(i)).toBeVisible()
  })

  test('without JavaScript every topic shows', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/faq')
    for (let i = 0; i < ja.faq.cats.length; i++) await expect(topics(page).nth(i)).toBeVisible()
    await context.close()
  })
})

test.describe('AC8: accordions', () => {
  test('first question open; toggling; several open; state survives filtering', async ({ page }) => {
    await open(page, '/faq')
    const buttons = questions(page)
    await expect(buttons.nth(0)).toHaveAttribute('aria-expanded', 'true')
    const total = await buttons.count()
    for (let i = 1; i < total; i++) await expect(buttons.nth(i)).toHaveAttribute('aria-expanded', 'false')

    const panelOf = async (button: Locator): Promise<Locator> =>
      page.locator(`[id="${await button.getAttribute('aria-controls')}"]`)
    await expect(await panelOf(buttons.nth(0))).toBeVisible()
    await expect(await panelOf(buttons.nth(1))).toBeHidden()

    const card = (button: Locator): Locator => button.locator('xpath=../..')
    await expect(card(buttons.nth(0))).toHaveCSS('border-top-color', 'rgb(35, 38, 74)')
    await expect(card(buttons.nth(1))).toHaveCSS('border-top-color', 'rgba(0, 0, 0, 0)')

    // Open a question in topic 2, as well as the first.
    const second = questions(topics(page).nth(1)).first()
    await second.click()
    await expect(second).toHaveAttribute('aria-expanded', 'true')
    await expect(await panelOf(second)).toHaveText(ja.faq.cats[1].items[0].a)
    await expect(buttons.nth(0)).toHaveAttribute('aria-expanded', 'true')

    // Filter away and back: both stay open.
    await chips(page).nth(3).click()
    await chips(page).nth(0).click()
    await expect(second).toHaveAttribute('aria-expanded', 'true')
    await expect(buttons.nth(0)).toHaveAttribute('aria-expanded', 'true')

    await buttons.nth(0).click()
    await expect(buttons.nth(0)).toHaveAttribute('aria-expanded', 'false')
    await expect(await panelOf(buttons.nth(0))).toBeHidden()
  })
})

test('AC9: computed styles at 1440', async ({ page }) => {
  await open(page, '/faq')
  // Hero
  const hero = page.locator('#main > section')
  await expect(hero).toHaveCSS('background-color', 'rgb(238, 232, 255)')
  await expectPx(hero, 'padding-bottom', 56, 'hero')
  await expectPx(hero.locator('> div'), 'max-width', 1000, 'hero container')
  await expect(hero.locator('p[lang="en"]')).toHaveCSS('color', 'rgb(75, 54, 184)')
  // Body
  const body = page.locator('#main > div')
  await expectPx(body, 'padding-top', 56, 'body')
  await expectPx(body, 'padding-bottom', 72, 'body')
  await expectPx(body.locator('> div'), 'max-width', 1000, 'body container')
  // Chips
  const group = page.locator('#main [role="group"]')
  await expectPx(group, 'margin-bottom', 28, 'chip group')
  await expectPx(group, 'column-gap', 10, 'chip group')
  const all = chips(page).nth(0)
  const other = chips(page).nth(1)
  await expectType(all, 15, 26.25, 'chip')
  await expectPx(all, 'padding-left', 18, 'chip')
  await expectPx(all, 'padding-top', 8, 'chip')
  await expectPx(all, 'border-top-width', 3, 'chip')
  await expect(all).toHaveCSS('background-color', 'rgb(31, 107, 209)')
  await expect(all).toHaveCSS('color', 'rgb(255, 255, 255)')
  await expect(other).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await expect(other).toHaveCSS('color', 'rgb(35, 38, 74)')
  // Topics
  const first = (await topics(page).nth(0).boundingBox())!
  const topicGap = (await topics(page).nth(1).boundingBox())!.y - first.y - first.height
  expect(topicGap).toBeCloseTo(36, 0)
  const h2 = topics(page).nth(0).locator('h2')
  await expectType(h2, 22, 38.5, 'topic h2')
  await expectPx(h2, 'margin-bottom', 14, 'topic h2')
  const dots = page.locator('#main h2 > span[aria-hidden="true"]')
  await expectPx(dots.first(), 'width', 14, 'dot')
  const dotColours = ['rgb(93, 182, 247)', 'rgb(111, 217, 168)', 'rgb(255, 143, 177)', 'rgb(255, 169, 77)']
  for (let i = 0; i < dotColours.length; i++) await expect(dots.nth(i)).toHaveCSS('background-color', dotColours[i])
  const question = questions(page).first()
  await expectType(question, 16, 28, 'question')
  await expectType(page.locator('#main h3 + div').first(), 16, 28, 'answer')
  await expectPx(question, 'padding-left', 18, 'question')
  await expectPx(question, 'padding-top', 16, 'question')
  await expectPx(question.locator('xpath=../..'), 'border-top-left-radius', 22, 'question card')
  // More box
  const more = moreBox(page)
  await expectPx(more, 'margin-top', 48, 'more box')
  await expectPx(more, 'border-top-left-radius', 32, 'more box')
  await expectPx(more, 'border-top-width', 3, 'more box')
  await expectPx(more, 'padding-top', 28, 'more box')
  await expectPx(more, 'padding-left', 40, 'more box')
  await expect(more).toHaveCSS('box-shadow', /rgb\(35, 38, 74\) 0px 6px 0px 0px$/)
  await expectType(more.locator('h2'), 22, 38.5, 'more h2')
  await expectType(more.locator('p'), 16, 28, 'more lead')
  await expectPx(more.locator('p'), 'margin-top', 6, 'more lead')
  const phone = more.locator('a').nth(0)
  await expectPx(phone, 'padding-left', 20, 'phone')
  await expectPx(phone, 'padding-top', 12, 'phone')
  await expectPx(phone, 'border-top-width', 3, 'phone')
  await expect(phone).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  const contact = more.locator('a').nth(1)
  await expectPx(contact, 'padding-left', 22, 'contact')
  await expectPx(contact, 'padding-top', 14, 'contact')
  await expect(contact).toHaveCSS('background-color', 'rgb(255, 122, 89)')
  await expect(contact).toHaveCSS('box-shadow', /rgb\(35, 38, 74\) 0px 4px 0px 0px$/)
})

test.describe('AC11: responsive', () => {
  for (const { url } of LOCALES) {
    for (const width of [375, 768, 1024, 1440]) {
      test(`${url} at ${width}: no horizontal scroll`, async ({ page }) => {
        await open(page, url, width, 900)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
      })
    }
  }
  const box = async (locator: Locator) => (await locator.first().boundingBox())!
  test('375: chips wrap, more box stacks', async ({ page }) => {
    await open(page, '/faq', 375, 800)
    expect((await box(chips(page).last())).y).toBeGreaterThan((await box(chips(page).first())).y + 20)
    const more = moreBox(page)
    expect((await box(more.locator('a'))).y).toBeGreaterThan((await box(more.locator('p'))).y + 20)
  })
  test('1440: more box side by side', async ({ page }) => {
    await open(page, '/faq', 1440)
    const more = moreBox(page)
    expect((await box(more.locator('a'))).x).toBeGreaterThan((await box(more.locator('h2'))).x + 300)
  })
})

test.describe('AC12: axe finds no violations', () => {
  for (const { url } of LOCALES) {
    for (const width of [375, 1440]) {
      test(`${url} at ${width}px`, async ({ page }) => {
        await open(page, url, width, 900)
        await expect(questions(page).first()).toHaveAttribute('aria-expanded', 'true')
        const violations = (await new AxeBuilder({ page }).analyze()).violations.map(
          (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html.slice(0, 160)).join(' | ')}`,
        )
        expect(violations).toEqual([])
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
      expect(await hrefOf('link[rel="canonical"]')).toBe(`${BASE}${prefix}/faq`)
      expect(await hrefOf('link[rel="alternate"][hreflang="ja"]')).toBe(`${BASE}/faq`)
      expect(await hrefOf('link[rel="alternate"][hreflang="en"]')).toBe(`${BASE}/en/faq`)
      expect(await hrefOf('link[rel="alternate"][hreflang="x-default"]')).toBe(`${BASE}/faq`)
    })
  }
})

test.describe('AC14: keyboard', () => {
  for (const { url, prefix, m } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url, 1440, 900)
      const questionCount = m.cats.reduce((sum, c) => sum + c.items.length, 0)
      const expected = [
        prefix || '/',
        ...Array<string>(m.cats.length + 1).fill('chip'),
        ...Array<string>(questionCount).fill('question'),
        'tel:07018777490',
        `${prefix}/contact?type=other`,
      ]
      const seen: string[] = []
      for (let i = 0; i < 120 && seen.length < expected.length; i++) {
        await page.keyboard.press('Tab')
        const info = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement
          const s = getComputedStyle(el)
          const kind = el.closest('[role="group"]') ? 'chip' : el.closest('h3') ? 'question' : el.getAttribute('href')
          return { kind: kind ?? el.tagName, inMain: !!el.closest('#main'), outline: `${s.outlineStyle} ${s.outlineWidth}` }
        })
        if (info.inMain) {
          expect(info.outline, info.kind).toBe('solid 3px')
          seen.push(info.kind)
        }
      }
      expect(seen).toEqual(expected)
    })
  }

  test('Enter and Space work on chips and questions', async ({ page }) => {
    await open(page, '/faq')
    await chips(page).nth(2).focus()
    await page.keyboard.press('Enter')
    await expect(chips(page).nth(2)).toHaveAttribute('aria-pressed', 'true')
    await expect(topics(page).nth(0)).toBeHidden()
    await chips(page).nth(0).focus()
    await page.keyboard.press('Space')
    await expect(topics(page).nth(0)).toBeVisible()
    const second = questions(page).nth(1)
    await second.focus()
    await page.keyboard.press('Enter')
    await expect(second).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Space')
    await expect(second).toHaveAttribute('aria-expanded', 'false')
  })

  test('decorations are hidden from assistive tech', async ({ page }) => {
    await open(page, '/faq')
    const total = ja.faq.cats.reduce((sum, c) => sum + c.items.length, 0)
    await expect(page.locator('#main h2 > span[aria-hidden="true"]')).toHaveCount(ja.faq.cats.length)
    await expect(page.locator('#main h3 > button > span[aria-hidden="true"]')).toHaveCount(total * 2)
    expect(await page.locator('#main [aria-hidden="true"] :is(a, button, input, [tabindex])').count()).toBe(0)
  })
})

test.describe('AC15: targets ≥ 44px', () => {
  for (const { url } of LOCALES) {
    for (const width of [375, 1440]) {
      test(`${url} at ${width}`, async ({ page }) => {
        await open(page, url, width, 900)
        const heights = await page
          .locator('#main :is(a, button)')
          .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))
        expect(heights.length).toBeGreaterThan(20)
        for (const h of heights) expect(h).toBeGreaterThanOrEqual(44)
      })
    }
  }
})
