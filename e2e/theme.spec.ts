import type { Page } from '@playwright/test'
import { expect, test } from './fixtures.ts'

function isDark(page: Page): Promise<boolean> {
  return page.evaluate(() => document.documentElement.classList.contains('dark'))
}

test('the theme is chosen in settings, persists and can follow the system', async ({ page, cspViolations }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/#/settings')
  const theme = page.getByRole('radiogroup', { name: 'Theme' })
  await expect(theme.getByRole('radio', { name: 'System' })).toHaveAttribute('aria-checked', 'true')
  expect(await isDark(page)).toBe(false)

  await theme.getByRole('radio', { name: 'Dark' }).click()
  expect(await isDark(page)).toBe(true)
  await page.reload()
  expect(await isDark(page)).toBe(true)
  await expect(page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name: 'Dark' })).toHaveAttribute(
    'aria-checked',
    'true',
  )

  await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name: 'System' }).click()
  expect(await isDark(page)).toBe(false)
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect.poll(() => isDark(page)).toBe(true)
  expect(await cspViolations()).toEqual([])
})

test('the sidebar has no search box or theme button', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Home', level: 1 })).toBeVisible()
  const sidebar = page.locator('[data-slot="sidebar"]')
  await expect(sidebar.getByRole('searchbox')).toHaveCount(0)
  await expect(sidebar.getByRole('button', { name: /mode/u })).toHaveCount(0)
})
