import { type Page, test as base, expect } from '@playwright/test'

declare global {
  interface Window {
    cspViolations: string[]
  }
}

export const test = base.extend<{ cspViolations: () => Promise<string[]> }>({
  cspViolations: async ({ page }, provide) => {
    await page.addInitScript(() => {
      window.cspViolations = []
      document.addEventListener('securitypolicyviolation', (e) => {
        window.cspViolations.push(
          `${e.violatedDirective} ${e.blockedURI} ${e.sample} ${e.sourceFile}:${e.lineNumber}:${e.columnNumber}`,
        )
      })
    })
    await provide(() => page.evaluate(() => window.cspViolations))
  },
})

export { expect }

export async function addTask(page: Page, title: string): Promise<void> {
  await page.getByRole('button', { name: 'New task', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'New task' })
  await dialog.getByLabel('Title').fill(title)
  await dialog.getByRole('button', { name: 'Create task' }).click()
  await expect(dialog).toBeHidden()
}

export async function setStatus(page: Page, title: string, status: string): Promise<void> {
  await page
    .getByRole('button', { name: new RegExp(`^Status of ${title}: `, 'u') })
    .locator('visible=true')
    .first()
    .click()
  await page.getByRole('menuitemradio', { name: status }).click()
}
