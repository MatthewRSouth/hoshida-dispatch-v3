import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'
import en from '../messages/en.json'
import ja from '../messages/ja.json'

const BASE = 'http://localhost:3000'
const LOCALES = [
  { url: '/contact', prefix: '', lang: 'ja', m: ja.contact, nav: ja.header.nav },
  { url: '/en/contact', prefix: '/en', lang: 'en', m: en.contact, nav: en.header.nav },
] as const
const TYPES = ['trial', 'pricing', 'brochure', 'other'] as const

const px = (value: string): number => Number.parseFloat(value)

/** Must match src/lib/form-token.ts MIN_FILL_MS (plus a little slack). */
const MIN_FILL_MS = 3200
const openedAt = new WeakMap<Page, number>()

/**
 * Stand-in for Cloudflare's script: renders the hidden token input the real widget adds.
 * The token is `window.__turnstileToken` (set with addInitScript) or a passing one.
 */
const FAKE_TURNSTILE = `
window.turnstile = {
  render(el, options) {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = options['response-field-name']
    input.value = window.__turnstileToken || 'fake-pass'
    el.appendChild(input)
    return 'fake-widget'
  },
  reset() {},
  remove() {},
}`

let ipCounter = 0

test.beforeEach(async ({ page }, testInfo) => {
  await page.route('https://challenges.cloudflare.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/javascript', body: FAKE_TURNSTILE }),
  )
  // Each test posts from its own address, so the in-memory rate limit doesn't leak between tests.
  ipCounter += 1
  const worker = testInfo.workerIndex % 250
  await page.setExtraHTTPHeaders({ 'x-real-ip': `10.${worker}.${Math.floor(ipCounter / 250) % 250}.${ipCounter % 250}` })
})

async function open(page: Page, url: string, width = 1440, height = 900): Promise<void> {
  await page.setViewportSize({ width, height })
  await page.goto(url)
  openedAt.set(page, Date.now())
  await page.evaluate(() => document.fonts.ready)
}

/** Waits out the form's minimum fill time, or the server treats the post as a bot. */
async function waitMinFill(page: Page): Promise<void> {
  const elapsed = Date.now() - (openedAt.get(page) ?? 0)
  if (elapsed < MIN_FILL_MS) await page.waitForTimeout(MIN_FILL_MS - elapsed)
}

let emailCounter = 0
/** A fresh address per submission: the per-address limit is 3 an hour. */
const uniqueEmail = (): string => `e2e-${process.pid}-${Date.now()}-${(emailCounter += 1)}@example.com`

const radios = (page: Page): Locator => page.locator('#main input[type="radio"][name="type"]')
const submit = (page: Page): Locator => page.locator('#main button[type="submit"]')
const formSection = (page: Page): Locator => page.locator('#main > div')
const panel = (page: Page): Locator => formSection(page).locator('> div > div').first()
const thanks = (page: Page): Locator => page.locator('#main [role="status"]')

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

async function fillRequired(page: Page, school = 'テスト園'): Promise<void> {
  await page.fill('#c-school', school)
  await page.fill('#c-name', 'テスト')
  await page.fill('#c-email', uniqueEmail())
  await page.check('#c-agree')
  await waitMinFill(page)
}

test.describe('AC1: route', () => {
  for (const { url, lang, m, nav } of LOCALES) {
    test(url, async ({ page }) => {
      const res = await page.goto(url)
      expect(res?.status()).toBe(200)
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(page.locator('#main h1')).toHaveText(m.title)
      const label = nav.find((n) => n.key === 'contact')?.label ?? ''
      await page.setViewportSize({ width: 1440, height: 900 })
      if (label) await expect(page.locator('header a[aria-current="page"]:visible')).toContainText(label)
    })
  }

  test('/ja/contact redirects', async ({ page }) => {
    await page.goto('/ja/contact')
    await expect(page).toHaveURL(`${BASE}/contact`)
  })
})

test.describe('AC2 + AC3: structure and headings', () => {
  for (const { url, m } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url)
      const sections = page.locator('#main > section')
      await expect(sections).toHaveCount(2)
      await expect(sections.nth(0)).toHaveAttribute('aria-labelledby', 'contact-hero-title')
      await expect(page.locator('#main > *').nth(1)).toHaveJSProperty('tagName', 'DIV')
      await expect(page.locator('#main > div form')).toHaveCount(1)
      await expect(page.locator('#main > div aside')).toHaveCount(1)
      await expect(sections.nth(1)).toHaveAttribute('id', 'privacy-policy')
      await expect(sections.nth(1)).toHaveAttribute('aria-labelledby', 'privacy-policy-title')
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('#main h2')).toHaveText([m.nextTitle, m.privacy])
      await expect(page.locator('#main :is(h3,h4,h5,h6)')).toHaveCount(0)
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
        m.inqLabel,
        ...m.inqTypes,
        m.req,
        m.opt,
        m.privacy,
        m.submitLabels[0],
        m.phoneLabel,
        m.phone,
        m.phoneHours,
        m.nextTitle,
        ...m.next,
        m.sidePhoto,
        m.policyLead,
        ...m.policy.flatMap((p) => [p.k, p.v]),
      ]
      for (const text of strings) expect(texts.has(text), text).toBe(true)
      await expect(main.locator('label[for="c-agree"] > span')).toHaveText(`${m.agree1}${m.privacy}${m.agree2}`)
      const labels = {
        'c-school': `${m.fSchool} ${m.req}`,
        'c-name': `${m.fName} ${m.req}`,
        'c-email': `${m.fEmail} ${m.req}`,
        'c-tel': `${m.fTel} ${m.opt}`,
        'c-city': `${m.fCity} ${m.opt}`,
        'c-kids': `${m.fKids} ${m.opt}`,
        'c-when': `${m.fWhen} ${m.opt}`,
        'c-msg': `${m.fMsg} ${m.opt}`,
      }
      for (const [id, text] of Object.entries(labels)) {
        await expect(main.locator(`label[for="${id}"] > span`).first()).toHaveText(text)
      }
      await expect(main.locator('#c-when')).toHaveAttribute('placeholder', m.fWhenPh)
      await expect(main.locator('fieldset > legend')).toHaveText(m.inqLabel)
      await expect(main.locator('dt')).toHaveText(m.policy.map((p) => p.k))
      await expect(main.locator('dd')).toHaveText(m.policy.map((p) => p.v))
      await expect(main.locator('nav')).toHaveAttribute('aria-label', m.crumbLabel)
      await expect(page.locator('body')).not.toContainText(/\bcontact\.[A-Za-z]/)
      await expect(main).toContainText('[')
      const all = (await main.textContent()) ?? ''
      for (const banned of ['念法', 'Nenpo', 'Ninpo']) expect(all).not.toContain(banned)
    })
  }

  test('the English eyebrow carries lang="en" on the Japanese page', async ({ page }) => {
    await open(page, '/contact')
    await expect(page.locator('#main p[lang="en"]', { hasText: ja.contact.eyebrow })).toHaveCount(1)
  })
})

test.describe('AC6: links', () => {
  for (const { url, prefix } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url)
      const hrefs = await page.locator('#main a').evaluateAll((els) => els.map((el) => el.getAttribute('href')))
      expect(hrefs).toEqual([prefix || '/', '#privacy-policy', 'tel:07018777490'])
    })
  }
})

test.describe('AC7: ?type= preselects the inquiry type', () => {
  for (const [i, type] of TYPES.entries()) {
    test(`?type=${type}`, async ({ page }) => {
      await open(page, `/contact?type=${type}`)
      await expect(radios(page).nth(i)).toBeChecked()
      await expect(submit(page)).toHaveText(ja.contact.submitLabels[i])
    })
  }

  for (const query of ['', '?type=nope', '?type=Pricing', '?type=pricing&type=other']) {
    test(`"${query}" falls back to trial`, async ({ page }) => {
      await open(page, `/contact${query}`)
      await expect(radios(page).nth(0)).toBeChecked()
    })
  }

  test('works without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/en/contact?type=brochure')
    await expect(radios(page).nth(2)).toBeChecked()
    await expect(submit(page)).toHaveText(en.contact.submitLabels[2])
    await expect(page.locator('#c-city')).toHaveCount(0)
    await context.close()
  })

  test('site CTAs land with the right type checked', async ({ page }) => {
    await open(page, '/how-it-works')
    await page.locator('#main a[href="/contact?type=pricing"]').first().click()
    await expect(page).toHaveURL(`${BASE}/contact?type=pricing`)
    await expect(radios(page).nth(1)).toBeChecked()
    await open(page, '/faq')
    await page.locator('#main a[href="/contact?type=other"]').click()
    await expect(radios(page).nth(3)).toBeChecked()
  })
})

test.describe('AC8 + AC9: radios switch fields and the submit label', () => {
  for (const { url, m } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url)
      const visible = async (id: string): Promise<boolean> => (await page.locator(`#${id}`).count()) === 1
      const expected = {
        trial: { city: true, kids: true, when: true },
        pricing: { city: true, kids: true, when: false },
        brochure: { city: false, kids: false, when: false },
        other: { city: true, kids: true, when: false },
      } as const
      await page.fill('#c-school', 'Keep me')
      for (const [i, type] of TYPES.entries()) {
        await page.locator(`label[for="inq-${type}"]`).click()
        await expect(radios(page).nth(i)).toBeChecked()
        await expect(submit(page)).toHaveText(m.submitLabels[i])
        expect(await visible('c-city'), `${type} city`).toBe(expected[type].city)
        expect(await visible('c-kids'), `${type} classes`).toBe(expected[type].kids)
        expect(await visible('c-when'), `${type} preferred`).toBe(expected[type].when)
        for (const id of ['c-school', 'c-name', 'c-email', 'c-tel', 'c-msg', 'c-agree']) {
          expect(await visible(id), `${type} ${id}`).toBe(true)
        }
        // Checked pill white with ink text; the others transparent with white text.
        const pill = page.locator(`label[for="inq-${type}"]`)
        await expect(pill).toHaveCSS('background-color', 'rgb(255, 255, 255)')
        await expect(pill).toHaveCSS('color', 'rgb(35, 38, 74)')
      }
      await expect(page.locator('label[for="inq-trial"]')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
      await expect(page.locator('label[for="inq-trial"]')).toHaveCSS('color', 'rgb(255, 255, 255)')
      await expect(page.locator('#c-school')).toHaveValue('Keep me')
    })
  }

  test('arrow keys move between radios', async ({ page }) => {
    await open(page, '/contact')
    await radios(page).nth(0).focus()
    await page.keyboard.press('ArrowRight')
    await expect(radios(page).nth(1)).toBeChecked()
    await expect(radios(page).nth(1)).toBeFocused()
    await expect(submit(page)).toHaveText(ja.contact.submitLabels[1])
  })
})

test.describe('AC10: required fields', () => {
  test('required + aria-required + autocomplete', async ({ page }) => {
    await open(page, '/contact')
    for (const id of ['c-school', 'c-name', 'c-email', 'c-agree']) {
      await expect(page.locator(`#${id}`)).toHaveAttribute('required', '')
      await expect(page.locator(`#${id}`)).toHaveAttribute('aria-required', 'true')
    }
    for (const id of ['c-tel', 'c-city', 'c-kids', 'c-when', 'c-msg']) {
      await expect(page.locator(`#${id}`)).not.toHaveAttribute('required', '')
    }
    await expect(page.locator('#c-email')).toHaveAttribute('type', 'email')
    const autocomplete = { 'c-school': 'organization', 'c-name': 'name', 'c-email': 'email', 'c-tel': 'tel', 'c-city': 'address-level2' }
    for (const [id, value] of Object.entries(autocomplete)) {
      await expect(page.locator(`#${id}`)).toHaveAttribute('autocomplete', value)
    }
  })

  test('an empty form does not submit', async ({ page }) => {
    await open(page, '/contact')
    await submit(page).click()
    await expect(thanks(page)).toHaveCount(0)
    expect(await page.locator('#c-school').evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true)
  })
})

test.describe('AC11 + Phase 5: submit through the Server Action', () => {
  for (const [i, type] of TYPES.entries()) {
    test(`${type}: posts once, thanks panel, focus`, async ({ page }) => {
      await open(page, `/en/contact?type=${type}`)
      await fillRequired(page)
      const posts: string[] = []
      page.on('request', (req) => {
        if (req.method() === 'POST') posts.push(req.url())
      })
      await submit(page).click()
      await expect(thanks(page)).toBeVisible()
      await expect(thanks(page)).toBeFocused()
      await expect(thanks(page)).toContainText(en.contact.thanksTitle)
      await expect(thanks(page)).toContainText(en.contact.thanksBodies[i])
      await expect(page.locator('#main form')).toHaveCount(0)
      expect(posts).toEqual([`${BASE}/en/contact?type=${type}`])
      expect(page.url()).toBe(`${BASE}/en/contact?type=${type}`)

      await thanks(page).getByRole('button', { name: en.contact.thanksBack }).click()
      await expect(radios(page).nth(i)).toBeChecked()
      await expect(page.locator('#c-school')).toHaveValue('')
      await expect(radios(page).nth(0)).toBeFocused()
    })
  }

  test('the form posts (no GET), so data never lands in the URL', async ({ page }) => {
    await open(page, '/contact')
    await expect(page.locator('#main form')).toHaveAttribute('method', 'post')
    expect(await page.locator('#main form').getAttribute('action')).toBeNull()
  })
})

test('AC12: computed styles at 1440', async ({ page }) => {
  await open(page, '/contact')
  // Hero
  const hero = page.locator('#main > section').nth(0)
  await expect(hero).toHaveCSS('background-color', 'rgb(255, 226, 122)')
  await expectPx(hero, 'padding-bottom', 56, 'hero')
  await expectPx(hero.locator('> div'), 'max-width', 1200, 'hero container')
  await expect(hero.locator('p[lang="en"]')).toHaveCSS('color', 'rgb(122, 51, 0)')
  // Body
  const body = formSection(page)
  await expectPx(body, 'padding-top', 56, 'body')
  await expectPx(body, 'padding-bottom', 72, 'body')
  await expectPx(body.locator('> div'), 'max-width', 1200, 'body container')
  await expectPx(body.locator('> div'), 'column-gap', 28, 'body')
  // Panel
  await expect(panel(page)).toHaveCSS('background-color', 'rgb(35, 38, 74)')
  await expect(panel(page)).toHaveCSS('color', 'rgb(255, 255, 255)')
  await expectPx(panel(page), 'border-top-left-radius', 36, 'panel')
  await expectPx(panel(page), 'padding-top', 36, 'panel')
  await expectPx(panel(page), 'padding-left', 44, 'panel')
  await expectPx(page.locator('#main form'), 'row-gap', 14, 'form')
  // Radios
  await expectType(page.locator('legend'), 15, 26.25, 'legend')
  const pill = page.locator('label[for="inq-trial"]')
  await expectType(pill, 14, 24.5, 'pill')
  await expectPx(pill, 'padding-left', 12, 'pill')
  await expectPx(pill, 'padding-right', 16, 'pill')
  await expectPx(pill, 'border-top-width', 2, 'pill')
  await expectPx(pill, 'min-height', 44, 'pill')
  await expectPx(radios(page).first(), 'width', 18, 'radio')
  // Fields
  const label = page.locator('label[for="c-school"]')
  await expectType(label, 14, 24.5, 'field label')
  await expectPx(label, 'row-gap', 6, 'field label')
  const input = page.locator('#c-school')
  await expectPx(input, 'border-top-left-radius', 14, 'input')
  await expectPx(input, 'padding-left', 16, 'input')
  await expectPx(input, 'padding-top', 12, 'input')
  await expectPx(input, 'min-height', 48, 'input')
  await expect(input).toHaveCSS('color', 'rgb(35, 38, 74)')
  await expect(label.locator('span > span')).toHaveCSS('color', 'rgb(255, 180, 160)')
  await expect(page.locator('label[for="c-tel"] span > span')).toHaveCSS('color', 'rgb(201, 203, 224)')
  // Agree + submit
  await expectType(page.locator('label[for="c-agree"]'), 15, 26.25, 'agree')
  await expectPx(page.locator('#c-agree'), 'width', 22, 'checkbox')
  await expect(page.locator('label[for="c-agree"] a')).toHaveCSS('color', 'rgb(255, 226, 122)')
  await expect(submit(page)).toHaveCSS('background-color', 'rgb(255, 122, 89)')
  await expect(submit(page)).toHaveCSS('color', 'rgb(35, 38, 74)')
  await expectType(submit(page), 18, 31.5, 'submit')
  await expectPx(submit(page), 'padding-left', 34, 'submit')
  await expectPx(submit(page), 'min-height', 52, 'submit')
  // Aside
  const aside = page.locator('#main aside')
  await expectPx(aside, 'row-gap', 18, 'aside')
  const phone = aside.locator('a[href^="tel:"]')
  await expectPx(phone, 'border-top-width', 3, 'phone card')
  await expectPx(phone, 'border-top-left-radius', 28, 'phone card')
  await expectPx(phone, 'padding-left', 24, 'phone card')
  await expectPx(phone, 'padding-top', 22, 'phone card')
  await expect(phone).toHaveCSS('box-shadow', /rgb\(35, 38, 74\) 0px 6px 0px 0px$/)
  await expectType(phone.locator('span').nth(1), 28, 49, 'phone number')
  await expectType(aside.locator('h2'), 19, 33.25, 'next h2')
  await expectPx(aside.locator('h2'), 'margin-bottom', 12, 'next h2')
  await expectType(aside.locator('li > span').nth(1), 15, 26.25, 'next step')
  await expectPx(aside.locator('li > span').first(), 'width', 32, 'step circle')
  await expectPx(aside.locator('.ph'), 'border-top-left-radius', 28, 'photo')
  // Thanks panel
  await fillRequired(page)
  await submit(page).click()
  await expect(thanks(page)).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await expectPx(thanks(page), 'border-top-left-radius', 28, 'thanks')
  await expectPx(thanks(page), 'padding-top', 34, 'thanks')
  await expectType(thanks(page).locator('p').first(), 23, 40.25, 'thanks title')
  await expectPx(thanks(page).locator('button'), 'border-top-width', 3, 'back button')
  await expectPx(thanks(page).locator('button'), 'min-height', 48, 'back button')
  // Privacy
  const privacy = page.locator('#privacy-policy')
  await expectPx(privacy, 'padding-top', 72, 'privacy')
  await expectPx(privacy, 'padding-bottom', 88, 'privacy')
  await expectPx(privacy, 'border-top-left-radius', 64, 'privacy')
  await expectPx(privacy, 'scroll-margin-top', 80, 'privacy')
  await expectPx(privacy.locator('> div'), 'max-width', 900, 'privacy container')
  await expectPx(privacy.locator('h2'), 'font-size', 34, 'privacy h2')
  await expect(privacy.locator('h2 + p')).toHaveCSS('color', 'rgb(74, 78, 114)')
  const row = privacy.locator('dl > div').first()
  await expect(row).toHaveCSS('background-color', 'rgb(255, 248, 231)')
  await expectPx(row, 'border-top-left-radius', 18, 'policy row')
  await expectPx(row, 'padding-left', 18, 'policy row')
  await expectPx(row, 'padding-top', 14, 'policy row')
})

test.describe('AC14: responsive', () => {
  for (const { url } of LOCALES) {
    for (const width of [375, 768, 1024, 1440]) {
      test(`${url} at ${width}: no horizontal scroll`, async ({ page }) => {
        await open(page, url, width, 900)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
      })
    }
  }
  const box = async (locator: Locator) => (await locator.first().boundingBox())!
  test('375: panel and aside stack, fields one column', async ({ page }) => {
    await open(page, '/contact', 375, 800)
    expect((await box(page.locator('#main aside'))).y).toBeGreaterThan((await box(panel(page))).y + 200)
    expect((await box(page.locator('#c-name'))).y).toBeGreaterThan((await box(page.locator('#c-school'))).y + 20)
  })
  test('1440: panel and aside side by side, fields two columns', async ({ page }) => {
    await open(page, '/contact', 1440)
    expect((await box(page.locator('#main aside'))).x).toBeGreaterThan((await box(panel(page))).x + 500)
    expect((await box(page.locator('#c-name'))).y).toBeCloseTo((await box(page.locator('#c-school'))).y, 0)
  })
})

test.describe('AC15: axe finds no violations', () => {
  for (const { url } of LOCALES) {
    for (const width of [375, 1440]) {
      test(`${url} at ${width}px, form and thanks panel`, async ({ page }) => {
        await open(page, url, width, 900)
        const check = async (): Promise<void> => {
          const violations = (await new AxeBuilder({ page }).analyze()).violations.map(
            (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html.slice(0, 160)).join(' | ')}`,
          )
          expect(violations).toEqual([])
        }
        await check()
        await fillRequired(page)
        await submit(page).click()
        await expect(thanks(page)).toBeVisible()
        await check()
      })
    }
  }
})

test.describe('AC16: metadata', () => {
  for (const { url, prefix, m } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url)
      await expect(page).toHaveTitle(m.metaTitle)
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', m.metaDescription)
      const hrefOf = async (selector: string): Promise<string> =>
        new URL((await page.locator(selector).getAttribute('href')) ?? '').href
      expect(await hrefOf('link[rel="canonical"]')).toBe(`${BASE}${prefix}/contact`)
      expect(await hrefOf('link[rel="alternate"][hreflang="ja"]')).toBe(`${BASE}/contact`)
      expect(await hrefOf('link[rel="alternate"][hreflang="en"]')).toBe(`${BASE}/en/contact`)
      expect(await hrefOf('link[rel="alternate"][hreflang="x-default"]')).toBe(`${BASE}/contact`)
    })
  }
})

test.describe('AC17: keyboard', () => {
  for (const { url, prefix } of LOCALES) {
    test(url, async ({ page }) => {
      await open(page, url, 1440, 900)
      const expected = [
        prefix || '/',
        'inq-trial',
        'c-school',
        'c-name',
        'c-email',
        'c-tel',
        'c-city',
        'c-kids',
        'c-when',
        'c-msg',
        'c-agree',
        '#privacy-policy',
        'submit',
        'tel:07018777490',
      ]
      const seen: string[] = []
      for (let i = 0; i < 60 && seen.length < expected.length; i++) {
        await page.keyboard.press('Tab')
        const info = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement
          const s = getComputedStyle(el)
          const kind = el.getAttribute('href') ?? (el.getAttribute('type') === 'submit' ? 'submit' : el.id)
          return { kind: kind || el.tagName, inMain: !!el.closest('#main'), outline: `${s.outlineStyle} ${s.outlineWidth}` }
        })
        if (info.inMain) {
          expect(info.outline, info.kind).toBe('solid 3px')
          seen.push(info.kind)
        }
      }
      expect(seen).toEqual(expected)
    })
  }

  test('decorations are hidden from assistive tech', async ({ page }) => {
    await open(page, '/contact')
    await expect(page.locator('#main aside li > span[aria-hidden="true"]')).toHaveCount(ja.contact.next.length)
    await fillRequired(page)
    await submit(page).click()
    await expect(thanks(page).locator('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})

test.describe('AC18: targets ≥ 44px', () => {
  for (const { url } of LOCALES) {
    for (const width of [375, 1440]) {
      test(`${url} at ${width}`, async ({ page }) => {
        await open(page, url, width, 900)
        const heights = await page
          // The privacy link sits inline in the agree sentence (WCAG 2.5.8 inline exception);
          // its 44px label is checked instead.
          .locator('#main :is(a:not(label a), button, input:not([type="radio"]):not([type="checkbox"]):not([type="hidden"]):not([tabindex="-1"]), textarea, label[for^="inq-"], label[for="c-agree"])')
          .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))
        expect(heights.length).toBeGreaterThan(15)
        for (const h of heights) expect(h).toBeGreaterThanOrEqual(44)
      })
    }
  }
})

const alert = (page: Page): Locator => page.locator('#main [role="alert"]')

test.describe('Phase 5: contact backend', () => {
  for (const { url, m } of LOCALES) {
    test(`${url}: invalid input shows inline errors in the page language, nothing sent`, async ({ page }) => {
      await open(page, url)
      // Skip the browser's own checks, as a script posting directly would.
      await page.locator('#main form').evaluate((form: HTMLFormElement) => {
        form.noValidate = true
      })
      await page.fill('#c-school', 'テスト園')
      await page.fill('#c-email', 'not-an-email')
      await waitMinFill(page)
      await submit(page).click()

      await expect(alert(page)).toHaveText(m.errSummary)
      await expect(page.locator('#c-name-error')).toHaveText(m.errRequired)
      await expect(page.locator('#c-email-error')).toHaveText(m.errInvalid)
      await expect(page.locator('#c-agree-error')).toHaveText(m.errAgree)
      await expect(page.locator('#c-school-error')).toHaveCount(0)
      await expect(page.locator('#c-name')).toHaveAttribute('aria-invalid', 'true')
      await expect(page.locator('#c-name')).toHaveAttribute('aria-describedby', 'c-name-error')
      await expect(page.locator('#c-name')).toBeFocused()
      // What was typed stays put.
      await expect(page.locator('#c-school')).toHaveValue('テスト園')
      await expect(thanks(page)).toHaveCount(0)
    })
  }

  test('a filled honeypot looks like a normal success', async ({ page }) => {
    await open(page, '/en/contact')
    await fillRequired(page)
    await page.locator('input[name="website"]').evaluate((input: HTMLInputElement) => {
      input.value = 'http://spam.example'
    })
    await submit(page).click()
    await expect(thanks(page)).toBeVisible()
  })

  test('a failed Turnstile check shows a retry message and keeps the input', async ({ page }) => {
    await page.addInitScript(() => {
      ;(window as unknown as { __turnstileToken: string }).__turnstileToken = 'fake-fail'
    })
    await open(page, '/en/contact')
    await fillRequired(page, 'Sunny School')
    await submit(page).click()
    await expect(alert(page)).toHaveText(en.contact.errVerify)
    await expect(alert(page)).toBeFocused()
    await expect(page.locator('#c-school')).toHaveValue('Sunny School')
    await expect(thanks(page)).toHaveCount(0)
  })

  test('a failed send shows the friendly error with the phone number', async ({ page }) => {
    await open(page, '/contact')
    await fillRequired(page, 'FAKE_SEND_FAIL')
    await submit(page).click()
    await expect(alert(page)).toHaveText(ja.contact.errUnavailable.replace('{phone}', ja.contact.phone))
    await expect(alert(page)).toContainText('070-1877-7490')
  })

  test('the 6th quick submit from one IP is refused with the phone number', async ({ page }) => {
    test.setTimeout(60_000)
    await open(page, '/en/contact')
    for (let sent = 0; sent < 5; sent += 1) {
      await fillRequired(page)
      await submit(page).click()
      await expect(thanks(page)).toBeVisible()
      await thanks(page).getByRole('button', { name: en.contact.thanksBack }).click()
    }
    await fillRequired(page)
    await submit(page).click()
    await expect(alert(page)).toHaveText(en.contact.errUnavailable.replace('{phone}', en.contact.phone))
    await expect(thanks(page)).toHaveCount(0)
  })

  test('the submit button is disabled while sending', async ({ page }) => {
    await open(page, '/en/contact')
    await fillRequired(page)
    await page.route('**/en/contact', async (route) => {
      if (route.request().method() === 'POST') await new Promise((resolve) => setTimeout(resolve, 500))
      await route.continue()
    })
    await submit(page).click()
    await expect(submit(page)).toBeDisabled()
    await expect(submit(page)).toHaveText(en.contact.sending)
    await expect(thanks(page)).toBeVisible()
  })

  test('the build ships no server secrets to the browser', async () => {
    const root = path.join(process.cwd(), '.next', 'static')
    const files = (await readdir(root, { recursive: true })).filter((file) => /\.(js|css|html|json)$/.test(file))
    expect(files.length).toBeGreaterThan(0)
    for (const file of files) {
      const content = await readFile(path.join(root, file), 'utf8')
      expect(content, file).not.toContain('e2e-form-signing-secret')
      expect(content, file).not.toMatch(/UPSTASH|TURNSTILE_SECRET|RESEND_API_KEY|FORM_SIGNING_SECRET/)
      expect(content, file).not.toMatch(/\bre_[A-Za-z0-9]{16,}/)
    }
  })
})
