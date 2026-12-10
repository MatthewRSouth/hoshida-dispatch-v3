import { expect, test } from '@playwright/test'
import en from '../messages/en.json'
import ja from '../messages/ja.json'
import { ALL_URLS } from './helpers'

const NAMESPACES = ['teachers', 'curriculum', 'how', 'faq', 'contact'] as const
const SUB_ROUTES = ['/teachers', '/curriculum', '/how-it-works', '/faq', '/contact']

test.describe('AC9: locale roots', () => {
  test('/ is Japanese', async ({ page }) => {
    const response = await page.goto('/')
    expect(response?.status()).toBe(200)
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja')
    await expect(page.getByRole('navigation', { name: ja.header.navLabel }).first()).toContainText(
      '講師と安心',
    )
  })

  test('/en is English', async ({ page }) => {
    const response = await page.goto('/en')
    expect(response?.status()).toBe(200)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('navigation', { name: en.header.navLabel }).first()).toContainText(
      'Teachers & safety',
    )
  })
})

test('AC10: /ja redirects to the unprefixed URL', async ({ request }) => {
  for (const [from, to] of [
    ['/ja', '/'],
    ['/ja/teachers', '/teachers'],
  ]) {
    const response = await request.get(from, { maxRedirects: 0 })
    expect([301, 307, 308]).toContain(response.status())
    expect(new URL(response.headers()['location'], 'http://localhost:3000').pathname).toBe(to)
  }
})

test.describe('AC11: the 12 URLs', () => {
  for (const url of ALL_URLS) {
    test(`${url} has one h1, one #main and the right title`, async ({ page }) => {
      const isEn = url === '/en' || url.startsWith('/en/')
      const messages = isEn ? en : ja
      const response = await page.goto(url)
      expect(response?.status()).toBe(200)

      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('main#main')).toHaveCount(1)
      await expect(page.locator('main')).toHaveCount(1)

      const path = url.replace(/^\/en/, '') || '/'
      const index = path === '/' ? -1 : SUB_ROUTES.indexOf(path)
      if (index === -1) {
        const { h1a, h1b, h1c } = messages.home
        expect(await page.locator('h1').textContent()).toBe(`${h1a}${h1b}${h1c}`)
        await expect(page).toHaveTitle(messages.home.metaTitle)
      } else {
        const ns = messages[NAMESPACES[index]]
        await expect(page.locator('h1')).toHaveText(ns.title)
        await expect(page).toHaveTitle(ns.metaTitle)
      }
    })
  }

  test('unknown paths return 404', async ({ request }) => {
    expect((await request.get('/does-not-exist')).status()).toBe(404)
    expect((await request.get('/en/does-not-exist')).status()).toBe(404)
  })
})

test('AC12: no Accept-Language detection and no locale cookie', async ({ request }) => {
  const response = await request.get('/', {
    headers: { 'Accept-Language': 'en-US,en;q=0.9' },
    maxRedirects: 0,
  })
  expect(response.status()).toBe(200)
  expect(await response.text()).toContain('<html lang="ja"')
  expect(response.headers()['set-cookie'] ?? '').not.toContain('NEXT_LOCALE')
})

test('AC25: /schools 301-redirects to /how-it-works', async ({ request }) => {
  const response = await request.get('/schools', { maxRedirects: 0 })
  expect(response.status()).toBe(301)
  expect(response.headers()['location']).toBe('/how-it-works')
})

test('AC25: robots.txt keeps Disallow: /parent-hub', async ({ request }) => {
  const response = await request.get('/robots.txt')
  expect(response.status()).toBe(200)
  expect(await response.text()).toContain('Disallow: /parent-hub')
})

test('AC8: no X-Powered-By header', async ({ request }) => {
  for (const url of ['/', '/en', '/parent-hub']) {
    const response = await request.get(url)
    expect(response.headers()['x-powered-by']).toBeUndefined()
  }
})
