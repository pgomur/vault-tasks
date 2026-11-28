import { expect, test } from './fixtures.ts'

test('navigates, opens dialogs and registers the service worker without CSP violations', async ({
  page,
  cspViolations,
}) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Today', level: 1 })).toBeVisible()

  await page.getByRole('button', { name: 'New task' }).click()
  await expect(page.getByRole('dialog', { name: 'New task' })).toBeVisible()
  await page.keyboard.press('Escape')

  await page.getByRole('link', { name: 'Upcoming' }).click()
  await expect(page.getByRole('heading', { name: 'Upcoming', level: 1 })).toBeVisible()
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible()

  expect(await page.evaluate(async () => Boolean((await navigator.serviceWorker.ready).active))).toBe(true)
  expect(await cspViolations()).toEqual([])
})

test('the CSP blocks network requests', async ({ page }) => {
  await page.goto('/')
  const result = await page.evaluate(() =>
    fetch('https://example.com/').then(
      () => 'allowed',
      () => 'blocked',
    ),
  )
  expect(result).toBe('blocked')
})
