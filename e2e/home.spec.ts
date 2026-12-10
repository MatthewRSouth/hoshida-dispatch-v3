import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'
import en from '../messages/en.json'
import ja from '../messages/ja.json'

const BASE = 'http://localhost:3000'
const LOCALES = [
  { url: '/', prefix: '', home: ja.home, footer: ja.footer },
  { url: '/en', prefix: '/en', home: en.home, footer: en.footer },
] as const

const rgb = (hex: string): string => {
  const n = parseInt(hex.slice(1), 16)
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`
}
const px = (value: string): number => Number.parseFloat(value)

async function openHome(page: Page, url: string, width = 1440, height = 900): Promise<void> {
  await page.setViewportSize({ width, height })
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
}

const sections = (page: Page): Locator => page.locator('#main > section')
const hero = (page: Page): Locator => sections(page).nth(0)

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

test.describe('AC1: sections in order, labelled', () => {
  for (const { url } of LOCALES) {
    test(url, async ({ page }) => {
      await openHome(page, url)
      const all = sections(page)
      await expect(all).toHaveCount(6)
      await expect(all.nth(2)).toHaveAttribute('id', 'features')
      // Hero, About, Features, Proof, Page cards, CtaBand.
      for (const i of [0, 1, 2, 4, 5]) {
        const labelledby = await all.nth(i).getAttribute('aria-labelledby')
        expect(labelledby, `section ${i}`).toBeTruthy()
        const tag = await page.locator(`#${labelledby}`).evaluate((el) => el.tagName)
        expect(['H1', 'H2']).toContain(tag)
        expect(await all.nth(i).locator(`#${labelledby}`).count()).toBe(1)
      }
      await expect(all.nth(3)).not.toHaveAttribute('aria-labelledby', /.+/)
      await expect(all.nth(0).locator('h1')).toHaveCount(1)
      await expect(all.nth(5).locator('h2')).toHaveCount(1)
    })
  }
})

test.describe('AC2: headings', () => {
  for (const { url, home } of LOCALES) {
    test(url, async ({ page }) => {
      await openHome(page, url)
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('#main h1')).toHaveText(home.h1a + home.h1b + home.h1c)
      await expect(page.locator('#main h2')).toHaveText([
        home.introTitle,
        home.featTitle,
        home.pagesTitle,
        home.bandTitle,
      ])
      await expect(page.locator('#main h3')).toHaveText(home.features.map((f) => f.t))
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

test.describe('AC3: copy comes from messages', () => {
  for (const { url, home } of LOCALES) {
    test(url, async ({ page }) => {
      await openHome(page, url)
      const main = page.locator('#main')
      const strings: string[] = [
        home.heroEyebrow,
        home.heroLead,
        home.ctaHow,
        home.ctaDoc,
        home.heroNote,
        home.sticker,
        home.photoHero,
        home.photoHero2,
        ...home.facts.flatMap((f) => [f.k, f.v]),
        home.introEyebrow,
        home.introTitle,
        home.introBody1,
        home.introBody2,
        home.introPhoto,
        home.featTitle,
        home.featLead,
        ...home.features.flatMap((f) => [f.t, f.d, f.p, f.more]),
        home.clientBadge,
        home.clientName,
        home.clientDesc,
        home.clientPhoto,
        home.voiceBadge,
        home.voiceQ,
        home.voiceR,
        home.voiceMore,
        home.pagesTitle,
        home.pagesLead,
        ...home.pageCards.flatMap((c) => [c.title, c.desc, c.p]),
        home.bandTitle,
        home.bandLead,
      ]
      for (const text of strings) await expect(main, text).toContainText(text)
      await expect(main.getByText(home.ctaTrial, { exact: true })).toHaveCount(2)
      await expect(page.locator('body')).not.toContainText(/\b(home|footer)\.[A-Za-z]/)

      // Placeholders keep their brackets.
      const bracketed = [
        ...home.facts.map((f) => f.v),
        home.heroNote,
        home.features[2].d,
        home.clientDesc,
        home.bandLead,
      ].filter((s) => /\[.+?\]/.test(s))
      expect(bracketed.length).toBeGreaterThan(4)
      for (const text of bracketed) await expect(main).toContainText(text)
    })
  }

  test('introEyebrow is English on the Japanese page and marked lang="en"', async ({ page }) => {
    await openHome(page, '/')
    await expect(page.locator('#main [lang="en"]', { hasText: 'ABOUT' })).toHaveCount(1)
  })
})

test.describe('AC4: client and voice', () => {
  for (const { url, home } of LOCALES) {
    test(url, async ({ page }) => {
      await openHome(page, url)
      const badge = page.locator('#main span', { hasText: new RegExp(`^${home.clientBadge}$`) })
      await expect(badge).toHaveCount(1)
      expect((await styles(badge, ['background-color']))['background-color']).toBe(rgb('#1f6bd1'))
      await expect(page.locator('#main p', { hasText: new RegExp(`^${home.clientName.replace(/[()]/g, '\\$&')}$`) })).toHaveCount(1)
      await expect(page.locator('#main')).toContainText(home.clientDesc)

      await expect(page.locator('#main figure')).toHaveCount(1)
      await expect(page.locator('#main blockquote')).toHaveCount(1)
      const figure = page.locator('#main figure')
      await expect(figure.locator('blockquote')).toHaveText(home.voiceQ)
      await expect(figure.locator('figcaption')).toHaveText(home.voiceR)
      await expect(figure).toContainText(home.voiceBadge)
      await expect(page.locator('#main')).not.toContainText(/Ninpo/i)
    })
  }
})

test.describe('AC5: links', () => {
  for (const { url, prefix, home } of LOCALES) {
    test(url, async ({ page }) => {
      await openHome(page, url)
      const links = page.locator('#main a')
      const hrefs = await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))
      expect(hrefs).toEqual([
        `${prefix}/contact?type=trial`,
        `${prefix}/how-it-works`,
        `${prefix}/how-it-works`,
        `${prefix}/teachers`,
        `${prefix}/teachers`,
        `${prefix}/curriculum`,
        `${prefix}/teachers`,
        `${prefix}/teachers`,
        `${prefix}/curriculum`,
        `${prefix}/how-it-works`,
        `${prefix}/faq`,
        `${prefix}/contact?type=trial`,
        `${prefix}/contact?type=brochure`,
      ])
      for (const href of hrefs) expect(href).not.toMatch(/\.dc\.html/)

      // Accessible names start with the visible title; the arrow and the caption are hidden.
      const names = [
        home.ctaTrial,
        home.ctaHow,
        ...home.features.map((f) => f.more),
        home.voiceMore,
        ...home.pageCards.map((c) => c.title),
        home.ctaTrial,
        home.ctaDoc,
      ]
      for (let i = 0; i < names.length; i++) {
        const name = await links.nth(i).evaluate((el) => {
          const clone = el.cloneNode(true) as HTMLElement
          clone.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove())
          return (clone.textContent ?? '').trim()
        })
        expect(name.startsWith(names[i]), `${name} / ${names[i]}`).toBe(true)
      }
      // The decorative arrow glyph is hidden from assistive tech.
      await expect(page.locator('#main a [aria-hidden="true"]', { hasText: '→' }).first()).toBeAttached()
    })
  }
})

test('AC7: computed styles at 1440 (ja)', async ({ page }) => {
  await openHome(page, '/')
  const main = page.locator('#main')

  const h1 = await styles(main.locator('h1'), ['font-size'])
  expect(px(h1['font-size'])).toBeCloseTo(56, 0)
  const highlight = await styles(main.locator('h1 span', { hasText: ja.home.h1b }), [
    'background-color',
    'color',
    'rotate',
    'border-top-left-radius',
  ])
  expect(highlight['background-color']).toBe(rgb('#ffffff'))
  expect(highlight.color).toBe(rgb('#c2361a'))
  expect(highlight.rotate).toBe('-1.5deg')
  expect(px(highlight['border-top-left-radius'])).toBe(18)

  expect((await styles(hero(page), ['background-color']))['background-color']).toBe(rgb('#ffe27a'))

  const dl = await styles(hero(page).locator('dl'), [
    'background-color',
    'border-top-width',
    'border-top-color',
    'border-top-left-radius',
    'box-shadow',
    'padding-top',
  ])
  expect(dl['background-color']).toBe(rgb('#ffffff'))
  expect(px(dl['border-top-width'])).toBe(3)
  expect(dl['border-top-color']).toBe(rgb('#23264a'))
  expect(px(dl['border-top-left-radius'])).toBe(28)
  expect(dl['box-shadow']).toContain('0px 6px 0px')
  expect(px(dl['padding-top'])).toBe(8)
  const tile = await styles(hero(page).locator('dl > div').first(), [
    'background-color',
    'border-top-left-radius',
    'padding-top',
    'padding-left',
  ])
  expect(tile['background-color']).toBe(rgb('#fff8e7'))
  expect(px(tile['border-top-left-radius'])).toBe(20)
  expect([px(tile['padding-top']), px(tile['padding-left'])]).toEqual([12, 18])

  const primary = await styles(main.locator('a').first(), [
    'font-size',
    'padding-top',
    'padding-left',
    'box-shadow',
    'background-color',
  ])
  expect(px(primary['font-size'])).toBe(18)
  expect([px(primary['padding-top']), px(primary['padding-left'])]).toEqual([15, 26])
  expect(primary['box-shadow']).toContain('0px 5px 0px')
  expect(primary['background-color']).toBe(rgb('#ff7a59'))
  const secondary = await styles(main.locator('a').nth(1), [
    'font-size',
    'padding-top',
    'padding-left',
    'border-top-width',
  ])
  expect(px(secondary['font-size'])).toBe(18)
  expect([px(secondary['padding-top']), px(secondary['padding-left'])]).toEqual([13, 24])
  expect(px(secondary['border-top-width'])).toBe(3)

  const sticker = await styles(main.getByText(ja.home.sticker, { exact: true }), [
    'box-shadow',
    'border-top-left-radius',
    'border-top-right-radius',
    'border-bottom-right-radius',
    'border-bottom-left-radius',
  ])
  expect(sticker['box-shadow']).toContain('0px 4px 0px')
  expect(
    [
      'border-top-left-radius',
      'border-top-right-radius',
      'border-bottom-right-radius',
      'border-bottom-left-radius',
    ].map((k) => px(sticker[k])),
  ).toEqual([22, 22, 22, 4])

  const cardBgs = ['#ffe3da', '#ddf1ff', '#ddf6ea', '#eee8ff'].map(rgb)
  const dotBgs = ['#ff7a59', '#7cc4ff', '#6fd9a8', '#b3a3ff'].map(rgb)
  const cards = main.locator('#features li')
  await expect(cards).toHaveCount(4)
  for (let i = 0; i < 4; i++) {
    const card = await styles(cards.nth(i), [
      'background-color',
      'border-top-left-radius',
      'padding-top',
      'padding-left',
      'padding-bottom',
    ])
    expect(card['background-color']).toBe(cardBgs[i])
    expect(px(card['border-top-left-radius'])).toBe(28)
    expect([px(card['padding-top']), px(card['padding-left']), px(card['padding-bottom'])]).toEqual([14, 14, 24])
    const dot = await styles(cards.nth(i).locator('span[aria-hidden="true"]').first(), ['background-color', 'width', 'height'])
    expect(dot['background-color']).toBe(dotBgs[i])
    expect([px(dot.width), px(dot.height)]).toEqual([42, 42])
  }

  const proof = await styles(sections(page).nth(3), [
    'background-color',
    'border-top-left-radius',
    'border-top-right-radius',
  ])
  expect(proof['background-color']).toBe(rgb('#ffe27a'))
  expect([px(proof['border-top-left-radius']), px(proof['border-top-right-radius'])]).toEqual([64, 64])

  const pageBgs = ['#ddf6ea', '#ddf1ff', '#ffe3ec', '#eee8ff'].map(rgb)
  const pageCards = sections(page).nth(4).locator('li > a')
  await expect(pageCards).toHaveCount(4)
  for (let i = 0; i < 4; i++) {
    const card = await styles(pageCards.nth(i), [
      'background-color',
      'border-top-width',
      'border-top-color',
      'box-shadow',
      'border-top-left-radius',
    ])
    expect(card['background-color']).toBe(pageBgs[i])
    expect(px(card['border-top-width'])).toBe(3)
    expect(card['border-top-color']).toBe(rgb('#23264a'))
    expect(card['box-shadow']).toContain('0px 6px 0px')
    expect(px(card['border-top-left-radius'])).toBe(28)
  }

  const band = sections(page).nth(5)
  const bandBox = await styles(band.locator('h2').locator('xpath=ancestor::div[contains(@class,"bg-coral")][1]'), [
    'padding-top',
    'padding-left',
    'background-color',
  ])
  expect(px(bandBox['padding-top'])).toBe(36)
  expect(px(bandBox['padding-left'])).toBe(52)
  expect(bandBox['background-color']).toBe(rgb('#ff7a59'))
  expect(px((await styles(band.locator('h2'), ['font-size']))['font-size'])).toBe(32)
})

test.describe('AC9: responsive', () => {
  const xs = async (locator: Locator): Promise<number[]> =>
    locator.evaluateAll((els) => [...new Set(els.map((el) => Math.round(el.getBoundingClientRect().x)))])

  test('375: single column, no horizontal scroll, bubble hidden', async ({ page }) => {
    await openHome(page, '/', 375, 800)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    const box = async (l: Locator) => (await l.boundingBox())!
    const blob = hero(page).locator('.ph').first()
    expect((await box(page.locator('#main h1'))).y).toBeLessThan((await box(blob)).y)
    const about = sections(page).nth(1)
    expect((await box(about.locator('.ph'))).y).toBeLessThan((await box(about.locator('h2'))).y)
    expect((await box(sections(page).nth(3).locator('.ph'))).y).toBeLessThan((await box(page.locator('#main figure'))).y)
    expect(await xs(page.locator('#features li'))).toHaveLength(1)
    expect(await xs(sections(page).nth(4).locator('li'))).toHaveLength(1)
    expect(await xs(hero(page).locator('dl > div'))).toHaveLength(1)
    await expect(hero(page).locator('.ph-blue')).toBeHidden()
  })

  test('bubble breakpoint: hidden at 600, visible at 601', async ({ page }) => {
    await openHome(page, '/', 600, 800)
    await expect(hero(page).locator('.ph-blue')).toBeHidden()
    await page.setViewportSize({ width: 601, height: 800 })
    await expect(hero(page).locator('.ph-blue')).toBeVisible()
  })

  test('1440: side by side, four columns', async ({ page }) => {
    await openHome(page, '/', 1440)
    const box = async (l: Locator) => (await l.boundingBox())!
    const blob = await box(hero(page).locator('.ph').first())
    const h1 = await box(page.locator('#main h1'))
    expect(blob.x).toBeGreaterThan(h1.x + h1.width - 1)
    const about = sections(page).nth(1)
    const aboutPhoto = await box(about.locator('.ph'))
    expect(aboutPhoto.x + aboutPhoto.width).toBeLessThanOrEqual((await box(about.locator('h2'))).x + 1)
    expect(await xs(page.locator('#features li'))).toHaveLength(4)
    expect(await xs(sections(page).nth(4).locator('li'))).toHaveLength(4)
    expect(await xs(hero(page).locator('dl > div'))).toHaveLength(4)
    const client = await box(sections(page).nth(3).locator('.ph'))
    const voice = await box(page.locator('#main figure'))
    expect(voice.x).toBeGreaterThan(client.x + client.width - 1)
  })

  for (const width of [768, 1024]) {
    for (const { url } of LOCALES) {
      test(`${url} at ${width}: no horizontal scroll`, async ({ page }) => {
        await openHome(page, url, width, 900)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
      })
    }
  }
})

test.describe('AC10: axe finds no violations', () => {
  for (const { url } of LOCALES) {
    for (const width of [375, 1440]) {
      test(`${url} at ${width}px`, async ({ page }) => {
        await openHome(page, url, width, 900)
        const results = await new AxeBuilder({ page }).analyze()
        expect(
          results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html.slice(0, 160)).join(' | ')}`),
        ).toEqual([])
      })
    }
  }

  test('mobile CTA bar is a labelled region', async ({ page }) => {
    for (const { url, footer } of LOCALES) {
      await openHome(page, url, 375, 800)
      await expect(page.getByRole('region', { name: footer.barLabel })).toBeVisible()
    }
  })
})

test.describe('AC11: metadata', () => {
  for (const { url, prefix, home } of LOCALES) {
    test(url, async ({ page }) => {
      await openHome(page, url)
      await expect(page).toHaveTitle(home.metaTitle)
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', home.metaDescription)
      // Next prints the site root without its trailing slash; both spell the same URL.
      const hrefOf = async (selector: string): Promise<string> =>
        new URL((await page.locator(selector).getAttribute('href')) ?? '').href
      expect(await hrefOf('link[rel="canonical"]')).toBe(`${BASE}${prefix || '/'}`)
      expect(await hrefOf('link[rel="alternate"][hreflang="ja"]')).toBe(`${BASE}/`)
      expect(await hrefOf('link[rel="alternate"][hreflang="en"]')).toBe(`${BASE}/en`)
      expect(await hrefOf('link[rel="alternate"][hreflang="x-default"]')).toBe(`${BASE}/`)
    })
  }
})

test.describe('AC12: keyboard', () => {
  for (const { url, prefix } of LOCALES) {
    test(url, async ({ page }) => {
      await openHome(page, url, 1440, 900)
      const expected = [
        `${prefix}/contact?type=trial`,
        `${prefix}/how-it-works`,
        `${prefix}/how-it-works`,
        `${prefix}/teachers`,
        `${prefix}/teachers`,
        `${prefix}/curriculum`,
        `${prefix}/teachers`,
        `${prefix}/teachers`,
        `${prefix}/curriculum`,
        `${prefix}/how-it-works`,
        `${prefix}/faq`,
        `${prefix}/contact?type=trial`,
        `${prefix}/contact?type=brochure`,
      ]
      const seen: string[] = []
      let first = true
      for (let i = 0; i < 80 && seen.length < expected.length; i++) {
        await page.keyboard.press('Tab')
        const info = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement
          const s = getComputedStyle(el)
          return {
            href: el.getAttribute('href'),
            inMain: !!el.closest('#main'),
            outline: `${s.outlineStyle} ${s.outlineWidth}`,
          }
        })
        if (first) {
          expect(info.href).toBe('#main')
          first = false
        }
        if (info.inMain) {
          expect(info.outline).toBe('solid 3px')
          seen.push(info.href ?? '')
        }
      }
      expect(seen).toEqual(expected)

      // Decorative parts are hidden and unfocusable.
      expect(await page.locator('#main [aria-hidden="true"] :is(a, button, input, [tabindex])').count()).toBe(0)
      expect(await hero(page).locator('svg[aria-hidden="true"]').count()).toBeGreaterThanOrEqual(2)

      await sections(page).nth(4).locator('li > a').first().focus()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(new RegExp(`${prefix}/teachers$`))
    })
  }
})

test.describe('AC13: motion', () => {
  const animated = (page: Page): Locator[] => [
    hero(page).locator('> svg').first(),
    hero(page).locator('.ph-blue').locator('xpath=..'),
    page.locator('#main').getByText(ja.home.sticker, { exact: true }),
  ]

  test('floaty runs by default', async ({ page }) => {
    await openHome(page, '/')
    for (const el of animated(page)) expect((await styles(el, ['animation-name']))['animation-name']).toBe('floaty')
  })

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' })
    test('animations are off', async ({ page }) => {
      await openHome(page, '/')
      for (const el of animated(page)) expect((await styles(el, ['animation-name']))['animation-name']).toBe('none')
    })
  })
})

test.describe('AC14: tap targets', () => {
  for (const { url } of LOCALES) {
    for (const width of [375, 1440]) {
      test(`${url} at ${width}: every link and button is at least 44px tall`, async ({ page }) => {
        await openHome(page, url, width, 900)
        const heights = await page
          .locator('#main :is(a, button)')
          .evaluateAll((els) => els.map((el) => [el.textContent?.slice(0, 30) ?? '', el.getBoundingClientRect().height]))
        expect(heights.length).toBeGreaterThan(10)
        for (const [name, height] of heights) expect(height, String(name)).toBeGreaterThanOrEqual(43.9)
      })
    }
  }
})
