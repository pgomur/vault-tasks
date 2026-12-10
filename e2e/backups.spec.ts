import type { Page } from '@playwright/test'
import { addTask, expect, test } from './fixtures.ts'

const PASSWORD = 'correct horse battery staple'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(window, 'showSaveFilePicker')
  })
})

async function openBackups(page: Page): Promise<void> {
  await page.getByRole('link', { name: 'Backups', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Backups', level: 1 })).toBeVisible()
}

async function exportBackup(page: Page): Promise<{ file: string; code: string }> {
  await page.getByRole('button', { name: 'Export', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Export backup' })
  const summary = dialog.getByRole('region', { name: 'Included in the backup' })
  await expect(summary).toContainText('Tasks1In the trash0Projects0Attached files0Approximate size')
  const sizeText = summary.getByText(/^\d+(?:\.\d)? KB$/u)
  await expect(sizeText).toBeVisible()
  const shownSize = Number(/^[\d.]+/u.exec((await sizeText.textContent()) ?? '')?.[0]) * 1024
  await dialog.getByLabel('Password', { exact: true }).fill('password1')
  await dialog.getByLabel('Repeat password').fill('password1')
  await dialog.getByRole('button', { name: 'Continue' }).click()
  await expect(dialog.getByText('Too easy to guess. Add more words or use the suggestion.')).toBeVisible()
  await dialog.getByLabel('Password', { exact: true }).fill(PASSWORD)
  await dialog.getByLabel('Repeat password').fill(PASSWORD)
  await expect(dialog.getByText(/^Strength: (?:Strong|Very strong)$/u)).toBeVisible()
  await dialog.getByRole('button', { name: 'Continue' }).click()
  const kit = page.getByRole('dialog', { name: 'Save your recovery key' })
  const code = (await kit.getByRole('status', { name: 'Recovery key' }).textContent()) ?? ''
  expect(code).toMatch(/^(?:[0-9A-Z]{4}-){13}[0-9A-Z]{4}$/u)
  await expect(kit.getByRole('button', { name: 'Export' })).toBeDisabled()
  await kit.getByLabel('I have saved my recovery key').check()
  const download = page.waitForEvent('download')
  await kit.getByRole('button', { name: 'Export' }).click()
  const saved = await download
  const { size } = await (await import('node:fs/promises')).stat(await saved.path())
  expect(Math.abs(size - shownSize)).toBeLessThanOrEqual(Math.max(64, size * 0.13))
  expect(saved.suggestedFilename()).toMatch(/^vault-tasks-\d{4}-\d{2}-\d{2}\.vtsk$/u)
  await expect(dialog.getByText('Backup saved')).toBeVisible()
  await dialog.getByRole('button', { name: 'Close' }).click()
  return { file: await saved.path(), code }
}

async function importBackup(page: Page, file: string, secret: { recovery?: string; password?: string }): Promise<void> {
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Import', exact: true }).click()
  await (await chooser).setFiles(file)
  const dialog = page.getByRole('dialog', { name: 'Import backup' })
  await dialog.getByLabel('Password', { exact: true }).fill('not the password')
  await dialog.getByRole('button', { name: 'Unlock' }).click()
  await expect(dialog.getByText('That password or recovery key does not open this backup.')).toBeVisible()
  if (secret.recovery === undefined) {
    await dialog.getByLabel('Password', { exact: true }).fill(secret.password ?? '')
  } else {
    await dialog.getByRole('button', { name: 'Use recovery key' }).click()
    await dialog.getByLabel('Recovery key').fill(secret.recovery.toLowerCase())
  }
  await dialog.getByRole('button', { name: 'Unlock' }).click()
  await expect(dialog.getByText('The backup contains 1 task · 0 projects · 0 files.')).toBeVisible()
}

async function taskVisible(page: Page, title: string): Promise<void> {
  await page.goto('/#/all')
  await expect(page.getByRole('button', { name: new RegExp(`^${title}`, 'u') }).first()).toBeVisible()
}

test('the backups page starts without exports and redirects file launches', async ({ page, cspViolations }) => {
  await page.goto('/')
  const card = page.getByRole('link', { name: /^Last encrypted backup/u })
  await expect(card).toHaveText('Last encrypted backupNever exported')
  await openBackups(page)
  await expect(page.getByRole('button', { name: 'Export', exact: true })).toBeEnabled()
  await expect(page.getByRole('button', { name: 'Import', exact: true }).first()).toBeEnabled()
  await expect(page.getByText('It is created with your first backup.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Data in this browser', level: 2 })).toBeVisible()
  await page.goto('/#/import')
  await expect(page.getByRole('heading', { name: 'Backups', level: 1 })).toBeVisible()
  await card.click()
  await expect(page).toHaveURL(/#\/backups$/u)
  expect(await cspViolations()).toEqual([])
})

test('exports an encrypted backup, replaces data with it and undoes the import', async ({ page, cspViolations }) => {
  await page.goto('/')
  await addTask(page, 'Water the plants')
  await openBackups(page)
  const { file, code } = await exportBackup(page)
  await expect(page.getByRole('link', { name: /^Last encrypted backup/u })).toHaveText(/just now$/u)
  await expect(page.getByText(/^Created .+\.$/u)).toBeVisible()
  await expect(
    page.getByText('It is shown only once and is not stored in this browser.', { exact: false }),
  ).toBeVisible()

  await page.goto('/#/all')
  await addTask(page, 'Buy seeds')
  await openBackups(page)
  await importBackup(page, file, { recovery: code })
  const dialog = page.getByRole('dialog', { name: 'Import backup' })
  await expect(dialog.getByText('Nothing changes: your data already has everything in this backup.')).toBeVisible()
  await dialog.getByRole('radio', { name: /^Replace my data/u }).check()
  const removed = dialog.getByRole('group').filter({ hasText: 'Tasks that are removed' })
  await removed.getByText('Tasks that are removed').click()
  await expect(removed.getByRole('listitem')).toHaveText(['Buy seeds'])
  await dialog.getByRole('button', { name: 'Import', exact: true }).click()
  await expect(dialog.getByText('Backup imported')).toBeVisible()
  await dialog.getByRole('button', { name: 'Close' }).click()
  await taskVisible(page, 'Water the plants')
  await expect(page.getByRole('button', { name: /^Buy seeds/u })).toHaveCount(0)
  await addTask(page, 'Added after importing')
  await openBackups(page)
  await expect(
    page.getByText(/^Imported just now\. You can go back to your data as it was before until .+\.$/u),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Undo import' }).click()
  const confirm = page.getByRole('dialog', { name: 'Undo the import?' })
  await expect(confirm.getByText('You made 1 change after importing. Undoing also loses it.')).toBeVisible()
  await confirm.getByRole('button', { name: 'Undo import' }).click()
  await expect(page.getByRole('button', { name: 'Undo import' })).toBeHidden()
  await taskVisible(page, 'Buy seeds')
  await taskVisible(page, 'Water the plants')
  await expect(page.getByRole('button', { name: /^Added after importing/u })).toHaveCount(0)
  expect(await cspViolations()).toEqual([])
})

test('merges a backup opened with its password', async ({ page, cspViolations }) => {
  await page.goto('/')
  await addTask(page, 'Water the plants')
  await openBackups(page)
  const { file } = await exportBackup(page)
  await page.goto('/#/all')
  await addTask(page, 'Buy seeds')
  await openBackups(page)
  await importBackup(page, file, { password: PASSWORD })
  const dialog = page.getByRole('dialog', { name: 'Import backup' })
  await expect(dialog.getByRole('radio', { name: /^Combine with my data/u })).toBeChecked()
  await dialog.getByRole('button', { name: 'Import', exact: true }).click()
  await expect(dialog.getByText('Backup imported')).toBeVisible()
  await dialog.getByRole('button', { name: 'Close' }).click()
  await taskVisible(page, 'Buy seeds')
  await taskVisible(page, 'Water the plants')
  expect(await cspViolations()).toEqual([])
})

test('a new recovery key only opens backups made after it', async ({ page, cspViolations }) => {
  await page.goto('/')
  await addTask(page, 'Water the plants')
  await openBackups(page)
  const first = await exportBackup(page)
  await page.getByRole('button', { name: 'Create another key' }).click()
  const renew = page.getByRole('dialog', { name: 'Create a new recovery key?' })
  await expect(renew.getByText(/^The new key only opens backups you make from now on\./u)).toBeVisible()
  await renew.getByRole('button', { name: 'Create key' }).click()
  const show = page.getByRole('dialog', { name: 'Save your new recovery key' })
  const code = (await show.getByRole('status', { name: 'Recovery key' }).textContent()) ?? ''
  expect(code).not.toBe(first.code)
  await expect(show.getByRole('button', { name: 'Save key' })).toBeDisabled()
  await show.getByLabel('I have saved my recovery key').check()
  await show.getByRole('button', { name: 'Save key' }).click()
  const saved = page.getByRole('dialog', { name: 'New recovery key saved' })
  await expect(saved.getByText(/^Backups you export from now on include it\./u)).toBeVisible()
  await saved.getByRole('button', { name: 'Export now' }).click()
  const dialog = page.getByRole('dialog', { name: 'Export backup' })
  await dialog.getByLabel('Password', { exact: true }).fill(PASSWORD)
  await dialog.getByLabel('Repeat password').fill(PASSWORD)
  const download = page.waitForEvent('download')
  await dialog.getByRole('button', { name: 'Export' }).click()
  const second = await (await download).path()
  await expect(dialog.getByText('Backup saved')).toBeVisible()
  await dialog.getByRole('button', { name: 'Close' }).click()

  await importBackup(page, second, { recovery: code })
  await page.getByRole('dialog', { name: 'Import backup' }).getByRole('button', { name: 'Cancel' }).click()
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Import', exact: true }).click()
  await (await chooser).setFiles(first.file)
  const importer = page.getByRole('dialog', { name: 'Import backup' })
  await importer.getByRole('button', { name: 'Use recovery key' }).click()
  await importer.getByLabel('Recovery key').fill(code)
  await importer.getByRole('button', { name: 'Unlock' }).click()
  await expect(importer.getByText('That password or recovery key does not open this backup.')).toBeVisible()
  await importer.getByLabel('Recovery key').fill(first.code)
  await importer.getByRole('button', { name: 'Unlock' }).click()
  await expect(importer.getByText('The backup contains 1 task · 0 projects · 0 files.')).toBeVisible()
  expect(await cspViolations()).toEqual([])
})

test('erases every task, project, file and setting from this browser', async ({ page, cspViolations }) => {
  await page.goto('/')
  await addTask(page, 'Water the plants')
  await page.evaluate(() => {
    localStorage.setItem('vault-tasks:view-mode', 'board')
  })
  await openBackups(page)
  const security = page.getByRole('heading', { name: 'How your backups are protected', level: 2 })
  await expect(security).toBeVisible()
  await expect(page.getByText('AES-256-GCM', { exact: false })).toBeHidden()
  await security.click()
  await expect(page.getByText('AES-256-GCM', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Erase everything' }).click()
  const dialog = page.getByRole('dialog', { name: 'Erase all data?' })
  await expect(
    dialog.getByText(/^This browser will lose 1 task · 0 projects · 0 files and every setting\./u),
  ).toBeVisible()
  const confirm = dialog.getByRole('button', { name: 'Erase everything' })
  await expect(confirm).toBeDisabled()
  await dialog.getByLabel('Type ERASE to confirm').fill('erase')
  await confirm.click()
  await expect(page).toHaveURL(/#\/$/u)
  await expect(page.getByRole('link', { name: /^Last encrypted backup/u })).toHaveText(
    'Last encrypted backupNever exported',
  )
  expect(await page.evaluate(() => localStorage.getItem('vault-tasks:view-mode'))).toBeNull()
  await page.goto('/#/all')
  await expect(page.getByRole('button', { name: /^Water the plants/u })).toHaveCount(0)
  expect(await cspViolations()).toEqual([])
})
