import type { Locator, Page } from '@playwright/test'
import { addTask, expect, test } from './fixtures.ts'

async function openFile(page: Page, details: Locator, name: string): Promise<string> {
  const popup = page.context().waitForEvent('page')
  await details.getByRole('button', { name: `Open ${name}` }).click()
  const opened = await popup
  await expect(opened.locator('body')).toHaveText('Passport and tickets')
  const url = opened.url()
  await opened.close()
  return url
}

test('subtasks are real tasks linked to their parent', async ({ page, cspViolations }) => {
  await page.goto('/#/all')
  await addTask(page, 'Plan the trip')
  await page.getByRole('button', { name: /^Plan the trip/u }).click()
  const details = page.getByRole('complementary', { name: 'Task details' })

  const newSubtask = details.getByRole('textbox', { name: 'Add a subtask…' })
  await newSubtask.fill('Book flights')
  await newSubtask.press('Enter')
  await newSubtask.fill('Pack')
  await newSubtask.press('Enter')
  await details.getByRole('button', { name: /^Status of Book flights: To do/u }).click()
  await page.getByRole('menuitemradio', { name: 'Done' }).click()
  await expect(details.getByText('1 of 2')).toBeVisible()

  const list = page.getByRole('region', { name: 'To do' })
  await expect(list.getByRole('button', { name: /^Pack/u })).toBeVisible()
  await expect(page.getByRole('main').getByText('1/2').locator('visible=true')).toBeVisible()

  await list.getByRole('button', { name: /^Status of Pack: To do/u }).click()
  await page.getByRole('menuitemradio', { name: 'In progress' }).click()
  await expect(details.getByRole('button', { name: /^Status of Pack: In progress/u })).toBeVisible()

  await details
    .getByRole('listitem')
    .filter({ hasText: 'Pack' })
    .getByText(/VT-[0-9A-F]+$/u)
    .click()
  await expect(details.getByText('Subtask of')).toBeVisible()
  await expect(details.getByRole('textbox', { name: 'Title' })).toHaveValue('Pack')
  await expect(details.getByRole('combobox', { name: 'Project' })).toBeDisabled()
  await details.getByRole('button', { name: 'Plan the trip' }).click()
  await expect(details.getByRole('textbox', { name: 'Title' })).toHaveValue('Plan the trip')

  await details.getByRole('button', { name: 'Delete' }).click()
  await expect(list).toBeHidden()
  await page.getByRole('link', { name: 'All' }).click()
  await expect(page.getByRole('region', { name: 'To do' }).getByRole('button', { name: /^Book flights/u })).toHaveCount(
    0,
  )
  await expect(
    page.getByRole('region', { name: 'Deleted', exact: true }).getByRole('button', { name: /^Book flights/u }),
  ).toBeVisible()
  expect(await cspViolations()).toEqual([])
})

test('files are kept with the task', async ({ page, cspViolations }) => {
  await page.goto('/#/all')
  await addTask(page, 'Write the report')
  await page.getByRole('button', { name: /^Write the report/u }).click()
  const details = page.getByRole('complementary', { name: 'Task details' })
  await details.getByLabel('Add files').setInputFiles({
    name: 'notes.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('Passport and tickets'),
  })
  await expect(details.getByText('notes.txt')).toBeVisible()
  const first = await openFile(page, details, 'notes.txt')
  const second = await openFile(page, details, 'notes.txt')
  expect(first).toMatch(/^blob:/u)
  expect(second).toBe(first)
  await expect(details.getByRole('button', { name: 'Download notes.txt' })).toBeVisible()

  await page.reload()
  await page.getByRole('button', { name: /^Write the report/u }).click()
  await expect(details.getByText('notes.txt')).toBeVisible()
  await details.getByRole('button', { name: 'Delete notes.txt' }).click()
  await expect(details.getByText('notes.txt')).toBeHidden()
  expect(await cspViolations()).toEqual([])
})

test('files can be dropped on the task', async ({ page, cspViolations }) => {
  await page.goto('/#/all')
  await addTask(page, 'Sort the receipts')
  await page.getByRole('button', { name: /^Sort the receipts/u }).click()
  const files = page.getByRole('complementary', { name: 'Task details' }).getByRole('region', { name: 'Files' })
  const transfer = await page.evaluateHandle(() => {
    const data = new DataTransfer()
    data.items.add(new File(['Total 42'], 'receipt.txt', { type: 'text/plain' }))
    return data
  })
  await files.dispatchEvent('dragover', { dataTransfer: transfer })
  await expect(files).toHaveClass(/ring-2/u)
  await files.dispatchEvent('drop', { dataTransfer: transfer })
  await expect(files.getByText('receipt.txt')).toBeVisible()
  await expect(files).not.toHaveClass(/ring-2/u)
  expect(await cspViolations()).toEqual([])
})
