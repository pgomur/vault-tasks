import { addTask, expect, setStatus, test } from './fixtures.ts'

test('home shows today’s tasks without completed ones and charts the activity', async ({ page, cspViolations }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Home', level: 1 })).toBeVisible()

  await page.getByRole('button', { name: 'New project' }).click()
  await page.getByLabel('Name').fill('Garden')
  await page.getByRole('button', { name: 'Create project' }).click()

  await addTask(page, 'Water the plants')
  await addTask(page, 'Pay the bills')

  await page.getByRole('link', { name: 'Garden' }).click()
  await addTask(page, 'Prune the roses')
  await page.getByRole('link', { name: 'Home' }).click()

  const activity = page.getByRole('region', { name: 'Activity' })
  await expect(activity.getByText('Completed per day')).toBeVisible()
  await expect(activity.getByText('Garden')).toBeVisible()
  await expect(activity.getByText('No project')).toBeVisible()

  await setStatus(page, 'Water the plants', 'Done')
  await expect(page.getByRole('main').getByText('Water the plants', { exact: true })).toBeHidden()
  await expect(page.getByRole('region', { name: 'Done' })).toHaveCount(0)
  const completedCard = activity.locator('[data-slot=card]').filter({ hasText: 'Completed per day' })
  await expect(completedCard.locator('[data-slot=card-action]')).toHaveText('1')
  expect(await cspViolations()).toEqual([])
})

test('home can be customized and the choice survives a reload', async ({ page, cspViolations }) => {
  await page.goto('/')
  await addTask(page, 'Water the plants')
  const activity = page.getByRole('region', { name: 'Activity' })
  await expect(activity.getByText('Completed per day')).toBeVisible()

  await page.getByRole('button', { name: 'Customize home' }).click()
  const panel = page.getByRole('dialog', { name: 'Customize home' })
  await panel.getByRole('switch', { name: 'Completed per day' }).click()
  await panel.getByRole('radio', { name: '2' }).click()
  await panel.getByRole('switch', { name: 'Key' }).click()
  await panel.getByRole('switch', { name: 'Type' }).click()
  await page.keyboard.press('Escape')

  await expect(activity.getByText('Completed per day')).toBeHidden()
  await expect(page.getByRole('button', { name: 'Type' })).toHaveCount(0)
  await expect(page.getByRole('main').getByText(/VT-[0-9A-F]{6}/u)).toHaveCount(0)

  await page.reload()
  await expect(page.getByText('Water the plants', { exact: true })).toBeVisible()
  await expect(activity.getByText('Completed per day')).toBeHidden()
  await expect(page.getByRole('button', { name: 'Type' })).toHaveCount(0)

  await page.getByRole('button', { name: 'Customize home' }).click()
  await panel.getByRole('button', { name: 'Reset to defaults' }).click()
  await page.keyboard.press('Escape')
  await expect(activity.getByText('Completed per day')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Type' })).toBeVisible()
  expect(await cspViolations()).toEqual([])
})

test('home customization is shared between open tabs', async ({ page, context }) => {
  await page.goto('/')
  const other = await context.newPage()
  await other.goto('/')
  await expect(other.getByRole('region', { name: 'Activity' }).getByText('By project')).toBeVisible()

  await page.getByRole('button', { name: 'Customize home' }).click()
  await page.getByRole('dialog', { name: 'Customize home' }).getByRole('switch', { name: 'By project' }).click()

  await expect(other.getByRole('region', { name: 'Activity' }).getByText('By project')).toBeHidden()
  await expect(other.getByRole('region', { name: 'Activity' }).getByText('Completed per day')).toBeVisible()
})

test('the project chart can only pick projects with pending tasks', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'New project' }).click()
  await page.getByLabel('Name').fill('Garden')
  await page.getByRole('button', { name: 'Create project' }).click()
  await page.getByRole('button', { name: 'New project' }).click()
  await page.getByLabel('Name').fill('Empty')
  await page.getByRole('button', { name: 'Create project' }).click()
  await page.getByRole('link', { name: 'Garden' }).click()
  await addTask(page, 'Prune the roses')
  await page.getByRole('link', { name: 'Home' }).click()

  await page.getByRole('button', { name: 'Customize home' }).click()
  const panel = page.getByRole('dialog', { name: 'Customize home' })
  await expect(panel.getByRole('checkbox', { name: /^Garden/u })).toBeVisible()
  await expect(panel.getByRole('checkbox', { name: /^Empty/u })).toHaveCount(0)
  await expect(panel.getByRole('checkbox', { name: /^No project/u })).toHaveCount(0)
})
