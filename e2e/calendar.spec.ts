import { addTask, expect, test } from './fixtures.ts'

function dayLabel(date: Date): string {
  return new Intl.DateTimeFormat('en-US', { weekday: 'long', day: 'numeric', month: 'long' }).format(date)
}

test('the calendar schedules tasks by day and keeps undated ones aside', async ({ page, cspViolations }) => {
  await page.goto('/#/upcoming')
  await expect(page).toHaveURL(/#\/calendar$/u)
  await expect(page.getByRole('heading', { name: 'Calendar', level: 1 })).toBeVisible()

  await page.getByRole('button', { name: `Add a task on ${dayLabel(new Date())}` }).click()
  const dialog = page.getByRole('dialog', { name: 'New task' })
  await dialog.getByLabel('Title').fill('Call the bank')
  await dialog.getByRole('button', { name: 'Create task' }).click()
  await expect(dialog).toBeHidden()

  const chip = page.getByRole('button', { name: 'Call the bank', exact: true })
  await expect(chip).toBeVisible()
  const undated = page.getByRole('complementary', { name: 'No date' })
  await chip.dragTo(undated)
  await expect(undated.getByRole('button', { name: /Call the bank/u })).toBeVisible()

  await page.getByRole('radio', { name: 'Week' }).click()
  const todayRow = page.getByRole('region', { name: dayLabel(new Date()) })
  await expect(todayRow).toBeVisible()
  await expect(todayRow).toContainText('No tasks')
  await undated.getByRole('button', { name: /Call the bank/u }).dragTo(todayRow)
  const rowCard = todayRow.getByRole('button', { name: /Call the bank/u })
  await expect(rowCard).toContainText(/VT-[0-9A-F]{6}/u)
  await expect(rowCard).toContainText('To do')
  await rowCard.dragTo(undated)
  await expect(undated.getByRole('button', { name: /Call the bank/u })).toBeVisible()
  await expect(page.getByRole('searchbox', { name: 'Search this week…' })).toBeVisible()
  await expect(page.getByRole('search').getByRole('button', { name: 'Project' })).toBeVisible()
  await expect(page.getByRole('search').getByRole('button', { name: 'Priority' })).toHaveCount(0)
  await expect(page.getByRole('radio', { name: 'Agenda' })).toHaveCount(0)
  await page.getByRole('radio', { name: 'Month' }).click()
  await expect(page.getByRole('searchbox', { name: 'Search this month…' })).toBeVisible()
  await expect(undated.getByRole('button', { name: /Call the bank/u })).toBeVisible()

  await undated.getByRole('button', { name: /Call the bank/u }).click()
  await expect(
    page.getByRole('complementary', { name: 'Task details' }).getByRole('textbox', { name: 'Title' }),
  ).toHaveValue('Call the bank')
  expect(await cspViolations()).toEqual([])
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('the calendar has no floating button and keeps undated tasks below the days', async ({
    page,
    cspViolations,
  }) => {
    await page.goto('/#/all')
    await page.getByRole('button', { name: 'New task', exact: true }).click()
    const dialog = page.getByRole('dialog', { name: 'New task' })
    await dialog.getByLabel('Title').fill('Someday idea')
    await dialog.getByRole('button', { name: 'Create task' }).click()
    await expect(dialog).toBeHidden()

    await page.goto('/#/calendar')
    const fab = page.getByRole('button', { name: 'New task', exact: true })
    await expect(fab).toHaveCount(0)
    const undated = page.getByRole('complementary', { name: 'No date' })
    await expect(undated.getByRole('button', { name: /Someday idea/u })).toBeVisible()

    await page.getByRole('button', { name: `Add a task on ${dayLabel(new Date())}` }).click()
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')

    await page.getByRole('radio', { name: 'Week' }).click()
    await expect(fab).toHaveCount(0)
    await expect(undated.getByRole('button', { name: /Someday idea/u })).toBeVisible()
    expect(await cspViolations()).toEqual([])
  })
})

test('undated tasks show their key, status, project and priority', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'New project' }).click()
  await page.getByLabel('Name').fill('Household')
  await page.getByRole('button', { name: 'Create project' }).click()
  await page.getByRole('link', { name: 'Household' }).click()
  await addTask(page, 'Fix the shelf')
  await page.getByText('Fix the shelf', { exact: true }).click()
  await page.getByRole('complementary', { name: 'Task details' }).getByRole('radio', { name: 'High' }).click()

  await page.getByRole('link', { name: 'Calendar' }).click()
  const card = page.getByRole('complementary', { name: 'No date' }).getByRole('button', { name: /Fix the shelf/u })
  await expect(card).toContainText(/VT-[0-9A-F]{6}/u)
  await expect(card).toContainText('To do')
  await expect(card).toContainText('Household')
  await expect(card).toContainText('High')
})

test('jumps to any month and year from the picker', async ({ page }) => {
  await page.goto('/#/calendar')
  await page.getByRole('radio', { name: 'Month' }).click()
  await page.getByRole('button', { name: 'Go to a month' }).click()
  const year = new Date().getFullYear()
  await page.getByRole('button', { name: 'Next year' }).click()
  await page.getByRole('button', { name: 'Next year' }).click()
  await page.getByRole('button', { name: `March ${year + 2}` }).click()
  await expect(page.getByRole('heading', { name: `March ${year + 2}`, level: 2 })).toBeVisible()

  await page.getByRole('button', { name: 'Go to a month' }).click()
  await page.getByRole('button', { name: 'Previous year' }).click()
  await page.getByRole('button', { name: `July ${year + 1}` }).click()
  await expect(page.getByRole('heading', { name: `July ${year + 1}`, level: 2 })).toBeVisible()

  await page.getByRole('radio', { name: 'Week' }).click()
  await expect(page.getByRole('button', { name: 'Go to a month' })).toHaveCount(0)
  await expect(page.getByRole('main').getByRole('heading', { level: 2 }).first()).toContainText(String(year + 1))
  await page.getByRole('button', { name: 'Today' }).click()
  await expect(page.getByRole('main').getByRole('heading', { level: 2 }).first()).toContainText(String(year))
})

test('a busy day in the week folds extra tasks into a "more" popover', async ({ page }) => {
  await page.goto('/#/calendar')
  await page.getByRole('radio', { name: 'Week' }).click()
  const add = page.getByRole('button', { name: `Add a task on ${dayLabel(new Date())}` })
  const dialog = page.getByRole('dialog', { name: 'New task' })
  const create = async (title: string): Promise<void> => {
    await add.click()
    await dialog.getByLabel('Title').fill(title)
    await dialog.getByRole('button', { name: 'Create task' }).click()
    await expect(dialog).toBeHidden()
  }
  await ['Task one', 'Task two', 'Task three', 'Task four', 'Task five', 'Task six'].reduce(async (previous, title) => {
    await previous
    await create(title)
  }, Promise.resolve())
  const row = page.getByRole('region', { name: dayLabel(new Date()) })
  const more = row.getByRole('button', { name: /^\+\d+ more$/u })
  await expect(more).toBeVisible()
  await more.click()
  await expect(page.getByRole('dialog').getByRole('button', { name: /Task six/u })).toBeVisible()
  await expect(page.getByRole('dialog').getByRole('button', { name: /Task one/u })).toBeVisible()
})
