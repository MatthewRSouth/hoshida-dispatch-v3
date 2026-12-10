import { expect, test } from '@playwright/test'

test.describe('AC24: Parent Hub', () => {
  test('renders inside the shell with noindex, title and one h1', async ({ page }) => {
    const response = await page.goto('/parent-hub')
    expect(response?.status()).toBe(200)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
    await expect(page).toHaveTitle('Parent Hub — Hoshida Dispatch')
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toHaveText('Parent Hub')
    await expect(page.locator('header')).toHaveCount(1)
    await expect(page.locator('footer')).toHaveCount(1)
  })

  test('keeps the old page text', async ({ page }) => {
    await page.goto('/parent-hub')
    const wrapper = page.locator('main#main > div[lang="en"]')
    await expect(wrapper).toHaveCount(1)
    // textContent: the headings are upper-cased by CSS only.
    const text = (await wrapper.textContent()) ?? ''
    const expected = [
      'Lesson updates & announcements · 念法幼稚園',
      'Term 1 · April 2026',
      'News & Announcements',
      'Lesson Schedule',
      'This Term',
      'Contact',
      'Term 1 Parent Information',
      'Placeholder notice about the upcoming term, lesson format, and what to expect.',
      'Mar 25',
      'Open Lesson — Wednesday, April 1 at 念法幼稚園',
      'Open to new families considering signing up.',
      'Apr 1',
      'Regular Classes Begin — Wednesday, April 8',
      'First regular lesson of the new term.',
      'Apr 8',
      'No Lesson — Wednesday, April 16',
      'Placeholder — national holiday.',
      'Apr 16',
      'Wednesday',
      'Wednesdays · All day',
      '念法幼稚園',
      'Mr. Brandon',
      'Makeup lesson dates will be announced in News & Announcements.',
      "This term we're focusing on everyday English vocabulary through games, conversation, and interactive activities.",
      'Full curriculum details coming soon.',
      'contact@hoshidadispatch.com',
      '070-1877-7490',
    ]
    for (const fragment of expected) expect(text).toContain(fragment)
  })

  for (const [width, columns] of [
    [375, 1],
    [1440, 2],
  ] as const) {
    test(`modules use ${columns} column(s) at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/parent-hub')
      const template = await page
        .locator('main#main div.grid.md\\:grid-cols-2')
        .evaluate((el) => getComputedStyle(el).gridTemplateColumns)
      expect(template.split(' ')).toHaveLength(columns)
    })
  }

  test('/en/parent-hub is 404', async ({ request }) => {
    expect((await request.get('/en/parent-hub')).status()).toBe(404)
  })

  test('the EN switcher goes to the English home page, not a 404', async ({ page }) => {
    await page.goto('/parent-hub')
    await expect(page.locator('header a[hreflang="en"]').first()).toHaveAttribute('href', '/en')
  })
})
