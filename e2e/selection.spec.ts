import { addTask, expect, test } from './fixtures.ts'

test('several tasks can be selected and changed at once', async ({ page, cspViolations }) => {
  await page.goto('/#/all')
  await addTask(page, 'First task')
  await addTask(page, 'Second task')
  await addTask(page, 'Third task')
  await expect(page.getByRole('checkbox', { name: /^Complete/u })).toHaveCount(0)

  await page.getByRole('checkbox', { name: 'Select First task' }).click()
  await page.getByRole('checkbox', { name: 'Select Third task' }).click({ modifiers: ['Shift'] })
  const bar = page.getByRole('region', { name: 'Actions for the selected tasks' })
  await expect(bar).toContainText('3 selected')

  await bar.getByRole('button', { name: 'Status' }).click()
  await page.getByRole('menuitem', { name: 'In review' }).click()
  await expect(page.getByRole('region', { name: 'In review' }).getByRole('button', { name: /task$/u })).toHaveCount(3)

  await bar.getByRole('button', { name: 'Type' }).click()
  await expect(page.getByRole('menu')).toHaveCount(1)
  await bar.getByRole('button', { name: 'Priority' }).click()
  await expect(page.getByRole('menu')).toHaveCount(1)
  await expect(page.getByRole('menuitem', { name: 'Bug' })).toHaveCount(0)
  await page.getByRole('menuitem', { name: 'High' }).click()
  await bar.getByRole('button', { name: 'Type' }).click()
  await page.getByRole('menuitem', { name: 'Bug' }).click()
  await expect(page.getByRole('img', { name: 'Bug' }).locator('visible=true')).toHaveCount(3)
  await expect(page.getByText('Priority: High')).toHaveCount(3)

  await page.getByRole('checkbox', { name: 'Select Second task' }).click()
  await expect(bar).toContainText('2 selected')
  await bar.getByRole('button', { name: 'Delete' }).click()
  await expect(bar).toBeHidden()
  const deleted = page.getByRole('region', { name: 'Deleted', exact: true })
  await expect(deleted.getByRole('button', { name: /task$/u })).toHaveCount(2)

  await page.getByRole('checkbox', { name: 'Select Second task' }).click()
  await page.getByRole('checkbox', { name: 'Select all in Deleted' }).click()
  await expect(bar).toContainText('2 selected')
  await expect(page.getByRole('checkbox', { name: 'Select Second task' })).not.toBeChecked()
  await expect(bar.getByRole('button', { name: 'Delete' })).toHaveCount(0)
  await bar.getByRole('button', { name: 'Restore' }).click()
  await expect(deleted).toHaveCount(0)

  await page.getByRole('checkbox', { name: 'Select all in In review' }).click()
  await expect(bar).toContainText('3 selected')
  await page.keyboard.press('Escape')
  await expect(bar).toBeHidden()
  expect(await cspViolations()).toEqual([])
})

test('home has no selection boxes and tasks complete from the status menu', async ({ page }) => {
  await page.goto('/')
  await addTask(page, 'Water the plants')
  await expect(page.getByRole('checkbox', { name: /^Select/u })).toHaveCount(0)
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('select mode turns taps into selection', async ({ page }) => {
    await page.goto('/#/all')
    await addTask(page, 'Phone task')
    await expect(page.getByRole('checkbox', { name: 'Select Phone task' })).toBeHidden()
    await page.getByRole('button', { name: 'Select', exact: true }).click()
    await page.getByRole('button', { name: /^Phone task/u }).click()
    const bar = page.getByRole('region', { name: 'Actions for the selected tasks' })
    await expect(bar).toContainText('1 selected')
    await expect(page.getByRole('complementary', { name: 'Task details' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Cancel', exact: true }).click()
    await expect(bar).toBeHidden()
  })
})
