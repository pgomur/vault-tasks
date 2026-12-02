import { expect, test } from './fixtures.ts'

test('the board groups by status, supports drag and drop and status changes from details', async ({
  page,
  cspViolations,
}) => {
  await page.goto('/')
  const quickAdd = page.getByRole('textbox', { name: 'Add a task' })
  await quickAdd.fill('Fix the VAT calculation')
  await quickAdd.press('Enter')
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
