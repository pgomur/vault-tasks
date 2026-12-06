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
  await expect(activity.getByText('Task flow')).toBeVisible()
  await expect(activity.getByText('Work by status')).toBeVisible()
  await expect(activity.getByText('3 pending', { exact: true })).toBeVisible()

  await setStatus(page, 'Water the plants', 'Done')
  await expect(page.getByRole('main').getByText('Water the plants', { exact: true })).toBeHidden()
  await expect(page.getByRole('region', { name: 'Done' })).toHaveCount(0)
  const flowCard = activity.locator('[data-slot=card]').filter({ hasText: 'Task flow' })
  await expect(flowCard.locator('[data-slot=card-action]')).toHaveCount(0)
  const statusCard = activity.locator('[data-slot=card]').filter({ hasText: 'Work by status' })
  await expect(statusCard.getByText('2 pending', { exact: true })).toBeVisible()
  expect(await cspViolations()).toEqual([])
})

test('home can be customized and the choice survives a reload', async ({ page, cspViolations }) => {
  await page.goto('/')
  await addTask(page, 'Water the plants')
  const activity = page.getByRole('region', { name: 'Activity' })
  await expect(activity.getByText('Task flow')).toBeVisible()

  await page.getByRole('button', { name: 'Customize home' }).click()
  const panel = page.getByRole('dialog', { name: 'Customize home' })
  await panel.getByRole('switch', { name: 'Task flow' }).click()
  await panel.getByRole('switch', { name: 'Key' }).click()
  await panel.getByRole('switch', { name: 'Type' }).click()
  await page.keyboard.press('Escape')

  await expect(activity.getByText('Task flow')).toBeHidden()
  await expect(page.getByRole('button', { name: 'Type' })).toHaveCount(0)
  await expect(page.getByRole('main').getByText(/VT-[0-9A-F]{6}/u)).toHaveCount(0)

  await page.reload()
  await expect(page.getByText('Water the plants', { exact: true })).toBeVisible()
  await expect(activity.getByText('Task flow')).toBeHidden()
  await expect(page.getByRole('button', { name: 'Type' })).toHaveCount(0)

  await page.getByRole('button', { name: 'Customize home' }).click()
  await panel.getByRole('button', { name: 'Reset to defaults' }).click()
  await page.keyboard.press('Escape')
  await expect(activity.getByText('Task flow')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Type' })).toBeVisible()
  expect(await cspViolations()).toEqual([])
})

test('home customization is shared between open tabs', async ({ page, context }) => {
  await page.goto('/')
  const other = await context.newPage()
  await other.goto('/')
  await expect(other.getByRole('region', { name: 'Activity' }).getByText('Work by status')).toBeVisible()

  await page.getByRole('button', { name: 'Customize home' }).click()
  await page.getByRole('dialog', { name: 'Customize home' }).getByRole('switch', { name: 'Work by status' }).click()

  await expect(other.getByRole('region', { name: 'Activity' }).getByText('Work by status')).toBeHidden()
  await expect(other.getByRole('region', { name: 'Activity' }).getByText('Task flow')).toBeVisible()
})
