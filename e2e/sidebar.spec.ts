import { expect, test } from './fixtures.ts'

test('the sidebar collapses to icons, keeps working and remembers the choice', async ({ page, cspViolations }) => {
  await page.goto('/')
  const sidebar = page.locator('[data-slot=sidebar]')
  await expect(sidebar).toHaveAttribute('data-state', 'expanded')
  const github = page.getByRole('link', { name: 'GitHub' })
  await expect(github).toHaveAttribute('href', 'https://github.com/pgomur')
  await expect(github).toHaveAttribute('target', '_blank')

  await page.getByRole('button', { name: 'Collapse menu' }).click()
  await expect(sidebar).toHaveAttribute('data-state', 'collapsed')
  await expect(page.getByText('Last encrypted backup')).toBeHidden()

  await page.getByRole('link', { name: 'All' }).click()
  await expect(page.getByRole('heading', { name: 'All', level: 1 })).toBeVisible()

  await page.reload()
  await expect(sidebar).toHaveAttribute('data-state', 'collapsed')
  await page.getByRole('button', { name: 'Expand menu' }).click()
  await expect(sidebar).toHaveAttribute('data-state', 'expanded')
  await expect(page.getByText('Last encrypted backup')).toBeVisible()
  expect(await cspViolations()).toEqual([])
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('the menu has no collapse button', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Open menu' }).click()
    await expect(page.getByRole('link', { name: 'All' }).first()).toBeVisible()
    await expect(page.getByRole('button', { name: 'Collapse menu' })).toHaveCount(0)
  })
})
