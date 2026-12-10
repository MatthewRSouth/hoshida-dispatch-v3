import { expect, test, type Page } from '@playwright/test'
import en from '../messages/en.json'
import ja from '../messages/ja.json'

const mainNav = (page: Page) => page.locator('header nav').first()

test('AC7: tokens and self-hosted font on /', async ({ page }) => {
  const external: string[] = []
  page.on('request', (request) => {
    if (/fonts\.(googleapis|gstatic)\.com/.test(request.url())) external.push(request.url())
  })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)

  const body = await page.locator('body').evaluate((el) => {
    const style = getComputedStyle(el)
    return { bg: style.backgroundColor, color: style.color, family: style.fontFamily }
  })
  expect(body.bg).toBe('rgb(255, 248, 231)')
  expect(body.color).toBe('rgb(35, 38, 74)')
  expect(body.family).toMatch(/^"?(Zen Maru Gothic|__Zen_Maru_Gothic)/)

  const cta = page.locator('header a[href="/contact?type=trial"]')
  const style = await cta.evaluate((el) => {
    const s = getComputedStyle(el)
    return { bg: s.backgroundColor, shadow: s.boxShadow }
  })
  expect(style.bg).toBe('rgb(255, 122, 89)')
  expect(style.shadow).toContain('0px 4px 0px')
  expect(external).toEqual([])
})

test.describe('AC13: language switcher', () => {
  test('EN on /teachers goes to /en/teachers', async ({ page }) => {
    await page.goto('/teachers')
    const en = page.locator('header').getByRole('link', { name: 'EN', exact: true })
    await expect(en).toHaveAttribute('hreflang', 'en')
    await en.click()
    await expect(page).toHaveURL(/\/en\/teachers$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })

  test('日本語 on /en/faq goes to /faq', async ({ page }) => {
    await page.goto('/en/faq')
    const ja = page.locator('header').getByRole('link', { name: '日本語' })
    await expect(ja).toHaveAttribute('href', '/faq')
    await ja.click()
    await expect(page).toHaveURL(/localhost:3000\/faq$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja')
  })

  test('keeps the query string', async ({ page }) => {
    await page.goto('/contact?type=trial')
    await page.locator('header').getByRole('link', { name: 'EN', exact: true }).click()
    await expect(page).toHaveURL(/\/en\/contact\?type=trial$/)
  })

  test('active language has aria-current="true" and the blue style', async ({ page }) => {
    await page.goto('/en')
    const active = page.locator('header [role="group"] a[aria-current="true"]')
    await expect(active).toHaveCount(1)
    await expect(active).toHaveText('EN')
    expect(await active.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
      'rgb(31, 107, 209)',
    )
  })
})

test.describe('AC14: current page in the nav', () => {
  test('marks カリキュラム on /curriculum only', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/curriculum')
    const links = mainNav(page).locator('a')
    await expect(links).toHaveCount(4)
    await expect(mainNav(page).locator('[aria-current]')).toHaveCount(1)
    const current = mainNav(page).locator('a[aria-current="page"]')
    await expect(current).toHaveText('カリキュラム')
    expect(await current.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
      'rgb(255, 226, 122)',
    )
  })

  test('marks nothing on /', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(mainNav(page).locator('[aria-current]')).toHaveCount(0)
  })

  test('nav hrefs per locale', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    const hrefs = await mainNav(page).locator('a').evaluateAll((els) => els.map((el) => el.getAttribute('href')))
    expect(hrefs).toEqual(['/teachers', '/curriculum', '/how-it-works', '/faq'])
    await page.goto('/en')
    const enHrefs = await mainNav(page).locator('a').evaluateAll((els) => els.map((el) => el.getAttribute('href')))
    expect(enHrefs).toEqual(['/en/teachers', '/en/curriculum', '/en/how-it-works', '/en/faq'])
  })
})

test('AC15: desktop layout at 1440x900', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/en')
  const tops = await mainNav(page).locator('a').evaluateAll((els) => els.map((el) => (el as HTMLElement).offsetTop))
  expect(new Set(tops).size).toBe(1)
  await expect(page.locator('header a[href="/en/contact?type=trial"]')).toBeVisible()
  await expect(page.getByRole('button', { name: en.header.menu })).toBeHidden()
  await expect(page.locator('div.fixed.bottom-0')).toBeHidden()
})

test.describe('AC16: collapsed layout', () => {
  for (const width of [1100, 375]) {
    for (const [locale, prefix, messages] of [
      ['ja', '', ja],
      ['en', '/en', en],
    ] as const) {
      test(`${locale} at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 })
        await page.goto(prefix || '/')
        await expect(mainNav(page)).toBeHidden()
        await expect(page.locator(`header a[href="${prefix}/contact?type=trial"]`)).toBeHidden()
        await expect(page.getByText(messages.header.brandSub)).toBeHidden()

        const button = page.getByRole('button', { name: messages.header.menu })
        await expect(button).toBeVisible()
        const box = await button.boundingBox()
        expect(box?.width).toBeGreaterThanOrEqual(44)
        expect(box?.height).toBeGreaterThanOrEqual(44)

        const bar = page.locator('div.fixed.bottom-0')
        await expect(bar).toBeVisible()
        expect(await bar.evaluate((el) => getComputedStyle(el).position)).toBe('fixed')
        const barBox = await bar.boundingBox()
        expect(Math.round((barBox?.y ?? 0) + (barBox?.height ?? 0))).toBe(800)
      })
    }
  }
})

test.describe('AC17: mobile menu by keyboard at 375px', () => {
  test.use({ viewport: { width: 375, height: 800 } })

  async function tabToMenuButton(page: Page): Promise<void> {
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab')
      const label = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))
      if (label === ja.header.menu) return
    }
    throw new Error('Menu button was not reached with Tab')
  }

  test('open, close with Esc, navigate, resize', async ({ page }) => {
    await page.goto('/')
    await tabToMenuButton(page)
    const button = page.getByRole('button', { name: ja.header.menu })
    await expect(button).toBeFocused()
    const outline = await button.evaluate((el) => {
      const s = getComputedStyle(el)
      return { width: s.outlineWidth, style: s.outlineStyle }
    })
    expect(outline).toEqual({ width: '3px', style: 'solid' })

    await page.keyboard.press('Enter')
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await expect(button).toHaveAttribute('aria-controls', 'mobile-menu')
    const menu = page.locator('#mobile-menu')
    await expect(menu).toBeVisible()
    const labels = [ja.header.home, ...ja.header.nav.map((item) => item.label)]
    await expect(menu.locator('a')).toHaveCount(labels.length + 1)
    for (const label of labels) await expect(menu.getByRole('link', { name: label, exact: true })).toBeVisible()

    const cta = menu.locator('a[href="/contact?type=trial"]')
    const menuBox = await menu.boundingBox()
    const ctaBox = await cta.boundingBox()
    // Full width: the panel's 20px side padding is the only gap.
    expect(ctaBox?.width).toBeGreaterThanOrEqual((menuBox?.width ?? 0) - 40 - 1)

    await page.keyboard.press('Escape')
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(button).not.toHaveAttribute('aria-controls', /.*/)
    await expect(button).toBeFocused()
    await expect(menu).toHaveCount(0)

    await button.click()
    await menu.getByRole('link', { name: ja.header.nav[0].label, exact: true }).click()
    await expect(page).toHaveURL(/\/teachers$/)
    await expect(button).toHaveAttribute('aria-expanded', 'false')

    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await page.setViewportSize({ width: 1200, height: 800 })
    // The button is display:none at this width, so a role query can't find it.
    await expect(page.locator(`button[aria-label="${ja.header.menu}"]`)).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    await expect(menu).toHaveCount(0)
  })
})

test('AC18: every trial CTA points at /contact?type=trial', async ({ page }) => {
  for (const [url, prefix] of [
    ['/', ''],
    ['/en', '/en'],
  ] as const) {
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto(url)
    await page.getByRole('button', { name: /Menu|メニュー/ }).click()
    const hrefs = await page
      .locator('a[href*="type=trial"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')))
    // header CTA, mobile menu, footer, mobile bar, plus the Home hero and CTA band
    expect(hrefs).toHaveLength(6)
    for (const href of hrefs) expect(href).toBe(`${prefix}/contact?type=trial`)
  }
})

test('AC19: footer content', async ({ page }) => {
  for (const [url, prefix, messages] of [
    ['/', '', ja],
    ['/en', '/en', en],
  ] as const) {
    await page.goto(url)
    const footer = page.locator('footer')
    await expect(footer).toContainText(messages.footer.about)
    const siteMap = footer.getByRole('navigation', { name: messages.footer.siteLabel })
    const hrefs = await siteMap.locator('a').evaluateAll((els) => els.map((el) => el.getAttribute('href')))
    expect(hrefs).toEqual(
      ['', '/teachers', '/curriculum', '/how-it-works', '/faq', '/contact'].map(
        (route) => `${prefix}${route}` || '/',
      ),
    )
    await expect(footer.locator('dl > div')).toHaveCount(5)
    for (const row of messages.footer.company) {
      await expect(footer.locator('dt', { hasText: row.k })).toBeVisible()
      await expect(footer).toContainText(row.v)
    }
    await expect(footer).toContainText('© Hoshida Dispatch（星田ディスパッチ）')
  }
})

test('AC20: the mobile-bar call link dials the footer number', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('/')
  const call = page.locator('div.fixed.bottom-0 a').first()
  await expect(call).toHaveText(ja.footer.call)
  await expect(call).toHaveAttribute('href', 'tel:07018777490')
  await page.goto('/en')
  await expect(page.locator('div.fixed.bottom-0 a').first()).toHaveAttribute('href', 'tel:07018777490')
})

test('AC21: skip link', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: ja.home.skip })
  await expect(skip).toBeFocused()
  const box = await skip.boundingBox()
  expect(box?.x).toBeGreaterThanOrEqual(0)
  await expect(skip).toBeInViewport()
  await page.keyboard.press('Enter')
  expect(await page.evaluate(() => document.activeElement?.id)).toBe('main')
})
