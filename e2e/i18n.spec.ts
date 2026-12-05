import { expect, test } from './fixtures.ts'

test('follows the browser language and switches to Spanish from settings', async ({ page, cspViolations }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Home', level: 1 })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('en')

  await page.getByRole('link', { name: 'Settings' }).click()
  await page.getByLabel('Language').click()
  await page.getByRole('option', { name: 'Español' }).click()
  await expect(page.getByRole('heading', { name: 'Ajustes', level: 1 })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('es')

  await page.reload()
  await page.getByRole('link', { name: 'Inicio' }).click()
  await expect(page.getByRole('heading', { name: 'Inicio', level: 1 })).toBeVisible()
  await page.getByRole('button', { name: 'Nueva tarea', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Nueva tarea' })
  await dialog.getByLabel('Título').fill('Comprar pan')
  await dialog.getByRole('button', { name: 'Crear tarea' }).click()
  await expect(dialog).toBeHidden()
  await expect(
    page.getByRole('button', { name: /^Estado de Comprar pan: Por hacer/u }).locator('visible=true'),
  ).toHaveCount(1)

  await page.getByRole('link', { name: 'Ajustes' }).click()
  await page.getByLabel('Idioma').click()
  await page.getByRole('option', { name: 'Automático (idioma del navegador)' }).click()
  await expect(page.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible()
  expect(await cspViolations()).toEqual([])
})

test.describe('Spanish browser', () => {
  test.use({ locale: 'es-ES' })

  test('starts in Spanish when the browser is in Spanish', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Inicio', level: 1 })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.lang)).toBe('es')
  })
})
