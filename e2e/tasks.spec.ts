import { addTask, expect, setStatus, test } from './fixtures.ts'

test('creating, editing and completing a task survives a reload', async ({ page, cspViolations }) => {
  await page.goto('/')
  await addTask(page, 'Call the plumber')

  await page.getByText('Call the plumber', { exact: true }).click()
  const details = page.getByRole('complementary', { name: 'Task details' })
  await details.getByLabel('Title').fill('Call the plumber about the leak')
  await details.getByLabel('Title').press('Tab')
  await expect(page.getByRole('button', { name: /^Call the plumber about the leak/u })).toBeVisible()
  await details.getByRole('radio', { name: 'High' }).click()
  await expect(details.getByRole('radio', { name: 'High' })).toHaveAttribute('aria-checked', 'true')

  await page.reload()
  await expect(page.getByText('Call the plumber about the leak', { exact: true })).toBeVisible()
  await expect(page.getByText('Priority: High')).toBeAttached()

  await setStatus(page, 'Call the plumber about the leak', 'Done')
  await expect(page.getByRole('button', { name: /^Call the plumber about the leak/u })).toBeHidden()
  await expect(page.getByRole('link', { name: 'Completed' })).toHaveCount(0)
  await page.goto('/#/completed')
  await expect(page.getByRole('heading', { name: 'All', level: 1 })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Done' })).toContainText('Call the plumber about the leak')
  expect(await cspViolations()).toEqual([])
})

test('creates a project and adds tasks from its view', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'New project' }).click()
  await page.getByLabel('Name').fill('Household')
  await page.getByRole('button', { name: 'Create project' }).click()

  await page.getByRole('link', { name: 'Household' }).click()
  await expect(page.getByRole('heading', { name: 'Household', level: 1 })).toBeVisible()
  await addTask(page, 'Change the light bulb')
  await expect(page.getByRole('region', { name: 'To do' })).toContainText('Change the light bulb')
})

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('opens details as a bottom sheet and reaches settings from the menu', async ({ page, cspViolations }) => {
    await page.goto('/')
    await addTask(page, 'Buy bread')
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
  await addTask(page, 'Temporary task')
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
  await addTask(page, 'Renew passport')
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

test('a task opens full screen with its own link and back keeps the filters', async ({ page, cspViolations }) => {
  await page.goto('/#/all')
  await addTask(page, 'Prepare the slides')
  await addTask(page, 'Book the room')
  await page.getByRole('searchbox', { name: 'Filter tasks…' }).fill('slides')
  await page.getByRole('button', { name: /^Prepare the slides/u }).click()

  await page.getByRole('link', { name: 'Open full screen' }).click()
  await expect(page).toHaveURL(/#\/tasks\/VT-[0-9A-F]{6,}$/u)
  const details = page.getByRole('complementary', { name: 'Details' })
  await details.getByRole('radio', { name: 'High' }).click()
  const link = page.url()

  await page.getByRole('button', { name: 'Back' }).click()
  await expect(page.getByRole('searchbox', { name: 'Filter tasks…' })).toHaveValue('slides')
  await expect(page.getByRole('button', { name: /^Book the room/u })).toHaveCount(0)

  await page.goto(link)
  await page.reload()
  await expect(page.getByRole('textbox', { name: 'Title' })).toHaveValue('Prepare the slides')
  await expect(
    page.getByRole('complementary', { name: 'Details' }).getByRole('radio', { name: 'High' }),
  ).toHaveAttribute('aria-checked', 'true')

  await page.goto('/#/tasks/VT-FFFFFF')
  await expect(page.getByText('Task not found')).toBeVisible()
  expect(await cspViolations()).toEqual([])
})

test('tags are added with Enter and never repeated', async ({ page, cspViolations }) => {
  await page.goto('/#/all')
  await addTask(page, 'Renew the passport')
  await page.getByRole('button', { name: /^Renew the passport/u }).click()
  const details = page.getByRole('complementary', { name: 'Task details' })
  const input = details.getByRole('textbox', { name: 'Add tag' })
  await input.fill('Errands')
  await input.press('Enter')
  await input.fill('errands')
  await input.press('Enter')
  await input.fill('   ')
  await input.press('Enter')
  await expect(input).toHaveValue('')
  await expect(details.getByRole('button', { name: /^Remove tag/u })).toHaveCount(1)
  expect(await cspViolations()).toEqual([])
})
