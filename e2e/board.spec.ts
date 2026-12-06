import { addTask, expect, test } from './fixtures.ts'

test('the board groups by status, supports drag and drop and status changes from details', async ({
  page,
  cspViolations,
}) => {
  await page.goto('/#/all')
  await expect(page.getByRole('radio', { name: 'Board' })).toHaveCount(0)
  await page.getByRole('button', { name: 'New project' }).click()
  await page.getByLabel('Name').fill('Accounting')
  await page.getByRole('button', { name: 'Create project' }).click()
  await page.getByRole('link', { name: 'Accounting' }).click()
  await addTask(page, 'Fix the VAT calculation')
  await expect(
    page
      .getByRole('main')
      .getByText(/VT-[0-9A-F]{6}/u)
      .first(),
  ).toBeVisible()

  await page.getByRole('radio', { name: 'Board' }).click()
  const todo = page.getByRole('region', { name: 'To do' })
  const doing = page.getByRole('region', { name: 'In progress' })
  await expect(todo).toContainText('Fix the VAT calculation')

  await todo.getByRole('button', { name: /Fix the VAT calculation/u }).dragTo(doing)
  await expect(doing).toContainText('Fix the VAT calculation')

  await doing.getByRole('button', { name: /Fix the VAT calculation/u }).click()
  const details = page.getByRole('complementary', { name: 'Task details' })
  await details.getByLabel('Status').click()
  await page.getByRole('option', { name: 'In review' }).click()
  await details.getByLabel('Type').click()
  await page.getByRole('option', { name: 'Bug' }).click()
  const review = page.getByRole('region', { name: 'In review' })
  await expect(review).toContainText('Fix the VAT calculation')
  await expect(review.getByLabel('Bug')).toBeVisible()

  await page.reload()
  await expect(page.getByRole('region', { name: 'In review' })).toContainText('Fix the VAT calculation')
  expect(await cspViolations()).toEqual([])
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('projects always show the list', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => {
      localStorage.setItem('vault-tasks:view-mode', 'board')
    })
    await page.reload()
    await page.getByRole('button', { name: 'Open menu' }).click()
    await page.getByRole('button', { name: 'New project' }).click()
    await page.getByLabel('Name').fill('Garden')
    await page.getByRole('button', { name: 'Create project' }).click()
    await page.getByRole('link', { name: 'Garden' }).click()
    await expect(page.getByRole('radio', { name: 'Board' })).toBeHidden()
    await expect(page.getByRole('region', { name: 'To do' })).toHaveCount(0)
    await expect(page.getByText('No tasks here.')).toBeVisible()
  })
})
