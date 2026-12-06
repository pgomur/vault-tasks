import { addTask, expect, test } from './fixtures.ts'

test('backups group export and import and the sidebar card only shows the last export', async ({
  page,
  cspViolations,
}) => {
  await page.goto('/')
  await addTask(page, 'Water the plants')
  const card = page.getByRole('link', { name: /^Last encrypted backup/u })
  await expect(card).toHaveText('Last encrypted backupNever exported')

  await page.getByRole('link', { name: 'Backups', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Backups', level: 1 })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Export' })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Import' })).toBeDisabled()
  await expect(page.getByText('Coming soon')).toHaveCount(2)
  await expect(page.getByRole('heading', { name: 'Data in this browser', level: 2 })).toBeVisible()
  await expect(page.getByText(/ of /u).first()).toBeVisible()

  await page.goto('/#/import')
  await expect(page.getByRole('heading', { name: 'Backups', level: 1 })).toBeVisible()
  await card.click()
  await expect(page).toHaveURL(/#\/backups$/u)
  expect(await cspViolations()).toEqual([])
})
