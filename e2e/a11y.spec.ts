import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

async function seriousViolations(page: Page): Promise<string[]> {
  const results = await new AxeBuilder({ page }).analyze()
  return results.violations
    .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
    .map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.html).join(' | ')}`)
}

test.describe('AC30: axe', () => {
  for (const url of ['/', '/en']) {
    test(`${url} at 1440px`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto(url)
      expect(await seriousViolations(page)).toEqual([])
    })

    test(`${url} at 375px with the menu open`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 800 })
      await page.goto(url)
      await page.getByRole('button', { name: /Menu|メニュー/ }).click()
      await expect(page.locator('#mobile-menu')).toBeVisible()
      expect(await seriousViolations(page)).toEqual([])
    })
  }
})

test.describe('AC24: axe on the Parent Hub', () => {
  for (const width of [375, 1440]) {
    test(`/parent-hub at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/parent-hub')
      expect(await seriousViolations(page)).toEqual([])
    })
  }
})
