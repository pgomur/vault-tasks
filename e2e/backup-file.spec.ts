import { writeFile } from 'node:fs/promises'
import { addTask, expect, test } from './fixtures.ts'

const PASSWORD = 'correct horse battery staple'

test('writes the encrypted backup straight into the file chosen in the save dialog', async ({
  page,
  cspViolations,
}, testInfo) => {
  await page.addInitScript(() => {
    Reflect.set(window, 'showSaveFilePicker', async () => {
      const root = await navigator.storage.getDirectory()
      return root.getFileHandle('chosen.vtsk', { create: true })
    })
  })
  await page.goto('/')
  await addTask(page, 'Water the plants')
  await page.getByRole('link', { name: 'Backups', exact: true }).click()
  await page.getByRole('button', { name: 'Export', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Export backup' })
  await dialog.getByLabel('Password', { exact: true }).fill(PASSWORD)
  await dialog.getByLabel('Repeat password').fill(PASSWORD)
  await dialog.getByRole('button', { name: 'Continue' }).click()
  const kit = page.getByRole('dialog', { name: 'Save your recovery key' })
  await kit.getByLabel('I have saved my recovery key').check()
  await kit.getByRole('button', { name: 'Export' }).click()
  await expect(dialog.getByText('Backup saved')).toBeVisible()
  await dialog.getByRole('button', { name: 'Close' }).click()

  const bytes = await page.evaluate(async () => {
    const root = await navigator.storage.getDirectory()
    const file = await (await root.getFileHandle('chosen.vtsk')).getFile()
    return Array.from(new Uint8Array(await file.arrayBuffer()))
  })
  expect(String.fromCodePoint(...bytes.slice(0, 4))).toBe('VTSK')
  const path = testInfo.outputPath('chosen.vtsk')
  await writeFile(path, Uint8Array.from(bytes))

  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Import', exact: true }).click()
  await (await chooser).setFiles(path)
  const importer = page.getByRole('dialog', { name: 'Import backup' })
  await importer.getByLabel('Password', { exact: true }).fill(PASSWORD)
  await importer.getByRole('button', { name: 'Unlock' }).click()
  await expect(importer.getByText('The backup contains 1 task · 0 projects · 0 files.')).toBeVisible()
  expect(await cspViolations()).toEqual([])
})
