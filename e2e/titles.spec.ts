import { addTask, expect, test } from './fixtures.ts'

test('the browser tab says where you are', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Home - Vault Task')
  await page.getByRole('button', { name: 'New project' }).click()
  await page.getByLabel('Name').fill('Garden')
  await page.getByRole('button', { name: 'Create project' }).click()
  await page.getByRole('link', { name: 'Garden' }).click()
  await expect(page).toHaveTitle('Garden - Vault Task')
  await addTask(page, 'Prune the roses')

  const visit = async (link: string, title: string): Promise<void> => {
    await page.getByRole('link', { name: link, exact: true }).click()
    await expect(page).toHaveTitle(title)
  }
  await visit('Calendar', 'Calendar - Vault Task')
  await visit('All', 'All - Vault Task')
  await visit('Projects', 'Projects - Vault Task')
  await visit('Backups', 'Backups - Vault Task')
  await visit('Settings', 'Settings - Vault Task')

  await page.getByRole('link', { name: 'All', exact: true }).click()
  await page.getByRole('button', { name: /^Prune the roses/u }).click()
  await page.getByRole('link', { name: 'Open full screen' }).click()
  await expect(page).toHaveTitle(/^VT-[0-9A-F]{6} - Prune the roses - Vault Task$/u)
})
