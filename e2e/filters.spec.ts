import { addTask, expect, test } from './fixtures.ts'

test('filters narrow the task list and can be reset', async ({ page, cspViolations }) => {
  await page.goto('/#/all')
  await addTask(page, 'Review the VAT calculation')
  await addTask(page, 'Design the logo')
  await addTask(page, 'Buy bread')
  const list = page.getByRole('region', { name: 'Pending' })
  await expect(list.getByRole('button', { name: /^Buy bread/u })).toBeVisible()

  await page.getByRole('searchbox', { name: 'Filter tasks…' }).fill('calculation')
  await expect(list.getByRole('button', { name: /^Review the VAT calculation/u })).toBeVisible()
  await expect(list.getByRole('button', { name: /^Buy bread/u })).toBeHidden()

  await page.getByRole('button', { name: 'Priority' }).click()
  await page.getByRole('menuitemcheckbox', { name: 'High' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByText('No tasks match the filters.')).toBeVisible()

  await page.getByRole('button', { name: 'Reset' }).click()
  await page.getByRole('button', { name: /^Date/u }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /^Today/u })
    .click()
  await page.keyboard.press('Escape')
  await expect(page.getByText('No tasks match the filters.')).toBeVisible()

  await page.getByRole('button', { name: 'Reset' }).click()
  await expect(list.getByRole('button', { name: /^Buy bread/u })).toBeVisible()
  await expect(list.getByRole('button', { name: /^Design the logo/u })).toBeVisible()
  expect(await cspViolations()).toEqual([])
})
