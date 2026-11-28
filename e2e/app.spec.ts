import { expect, test } from '@playwright/test'

declare global {
  interface Window {
    cspViolations: string[]
  }
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.cspViolations = []
    document.addEventListener('securitypolicyviolation', (e) => {
      window.cspViolations.push(
        `${e.violatedDirective} ${e.blockedURI} ${e.sample} ${e.sourceFile}:${e.lineNumber}:${e.columnNumber}`,
      )
    })
  })
})

test('la app carga y navega sin violaciones de CSP', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Tareas' })).toBeVisible()

  await page.getByRole('button', { name: 'Acerca de vault-tasks' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()

  await page.getByRole('link', { name: 'Ajustes' }).click()
  await expect(page.getByRole('heading', { name: 'Ajustes' })).toBeVisible()
  await page.getByRole('link', { name: 'Importar' }).click()
  await expect(page.getByRole('heading', { name: 'Importar' })).toBeVisible()

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Importar' })).toBeVisible()

  expect(await page.evaluate(() => navigator.serviceWorker.ready.then((r) => !!r.active))).toBe(true)

  expect(await page.evaluate(() => window.cspViolations)).toEqual([])
})

test('la CSP bloquea las peticiones de red', async ({ page }) => {
  await page.goto('/')
  const result = await page.evaluate(() =>
    fetch('https://example.com/').then(
      () => 'permitida',
      () => 'bloqueada',
    ),
  )
  expect(result).toBe('bloqueada')
})
