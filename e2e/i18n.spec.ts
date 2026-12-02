import { expect, test } from './fixtures.ts'

test('follows the browser language and switches to Spanish from settings', async ({ page, cspViolations }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Today', level: 1 })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('en')

  await page.getByRole('link', { name: 'Settings' }).click()
  await page.getByLabel('Language').click()
  await page.getByRole('option', { name: 'Español' }).click()
  await expect(page.getByRole('heading', { name: 'Ajustes', level: 1 })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('es')

  await page.reload()
  await page.getByRole('link', { name: 'Hoy' }).click()
  await expect(page.getByRole('heading', { name: 'Hoy', level: 1 })).toBeVisible()
  await page.getByRole('textbox', { name: 'Añadir una tarea' }).fill('Comprar pan')
  await page.getByRole('textbox', { name: 'Añadir una tarea' }).press('Enter')
  await expect(page.getByRole('checkbox', { name: 'Completar: Comprar pan' })).toBeVisible()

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
    await expect(page.getByRole('heading', { name: 'Hoy', level: 1 })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.lang)).toBe('es')
  })
})
