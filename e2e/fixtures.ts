import { test as base, expect } from '@playwright/test'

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
