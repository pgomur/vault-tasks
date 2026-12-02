import { expect, test } from './fixtures.ts'

test('creating, editing and completing a task survives a reload', async ({ page, cspViolations }) => {
  await page.goto('/')
  const quickAdd = page.getByRole('textbox', { name: 'Add a task' })
  await quickAdd.fill('Call the plumber')
  await quickAdd.press('Enter')

  await page.getByText('Call the plumber', { exact: true }).click()
  const details = page.getByRole('complementary', { name: 'Task details' })
  await details.getByLabel('Title').fill('Call the plumber about the leak')
  await details.getByLabel('Title').press('Tab')
  await expect(page.getByRole('button', { name: /^Call the plumber about the leak/u })).toBeVisible()
  await details.getByRole('radio', { name: 'P1' }).click()
  await expect(details.getByRole('radio', { name: 'P1' })).toHaveAttribute('aria-checked', 'true')

  await page.reload()
  await expect(page.getByText('Call the plumber about the leak', { exact: true })).toBeVisible()
  await expect(page.getByText('Priority 1')).toBeAttached()

  await page.getByRole('checkbox', { name: 'Complete: Call the plumber about the leak' }).click()
  await expect(page.getByRole('region', { name: 'Completed' })).toContainText('Call the plumber about the leak')
  expect(await cspViolations()).toEqual([])
})

test('creates a project and adds tasks from its view', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'New project' }).click()
  await page.getByLabel('Name').fill('Home')
  await page.getByRole('button', { name: 'Create project' }).click()

  await page.getByRole('link', { name: 'Home' }).click()
  await expect(page.getByRole('heading', { name: 'Home', level: 1 })).toBeVisible()
  await page.getByRole('textbox', { name: 'Add a task' }).fill('Change the light bulb')
  await page.getByRole('textbox', { name: 'Add a task' }).press('Enter')
  await expect(page.getByRole('region', { name: 'Pending' })).toContainText('Change the light bulb')
})

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('opens details as a bottom sheet and reaches settings from the menu', async ({ page, cspViolations }) => {
    await page.goto('/')
    await page.getByRole('textbox', { name: 'Add a task' }).fill('Buy bread')
    await page.getByRole('textbox', { name: 'Add a task' }).press('Enter')
    await page.getByText('Buy bread', { exact: true }).click()
    await expect(page.getByRole('dialog', { name: 'Task details' })).toBeVisible()
    await page.getByRole('button', { name: 'Done' }).click()
    await expect(page.getByRole('dialog')).toBeHidden()

    await page.getByRole('button', { name: 'Open menu' }).click()
    await page.getByRole('link', { name: 'Settings' }).click()
    await expect(page.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible()
    await expect(page.getByRole('dialog')).toBeHidden()
    expect(await cspViolations()).toEqual([])
  })
})

test('can create a task after deleting the last one', async ({ page, cspViolations }) => {
  await page.goto('/')
  const quickAdd = page.getByRole('textbox', { name: 'Add a task' })
  await quickAdd.fill('Temporary task')
  await quickAdd.press('Enter')
  await page.getByRole('main').getByText('Temporary task', { exact: true }).click()
  await page.getByRole('complementary', { name: 'Task details' }).getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByRole('main').getByText('Temporary task', { exact: true })).toBeHidden()

  await page.getByRole('button', { name: 'New task' }).click()
  await page.getByRole('dialog', { name: 'New task' }).getByLabel('Title').fill('Final task')
  await page.getByRole('button', { name: 'Create task' }).click()
  await expect(page.getByRole('main').getByText('Final task', { exact: true })).toBeVisible()
  expect(await cspViolations()).toEqual([])
})

test('picks and clears a due date with the calendar', async ({ page, cspViolations }) => {
  await page.goto('/#/all')
  const quickAdd = page.getByRole('textbox', { name: 'Add a task' })
  await quickAdd.fill('Renew passport')
  await quickAdd.press('Enter')
  await page.getByRole('main').getByText('Renew passport', { exact: true }).click()
  const details = page.getByRole('complementary', { name: 'Task details' })
  const due = details.getByLabel('Due date')
  await expect(due).toHaveText('Pick a date')

  await due.click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /^Today/u })
    .click()
  await expect(due).toHaveText(/^Today/u)

  await due.click()
  await page.getByRole('button', { name: 'Clear date' }).click()
  await expect(due).toHaveText('Pick a date')
  expect(await cspViolations()).toEqual([])
})
