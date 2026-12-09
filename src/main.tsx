import '@fontsource-variable/inter'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { ensurePersistentStorage } from '@/lib/storage'
import { registerServiceWorker } from '@/lib/sw'
import { startBackupHousekeeping } from '@/features/backup/data/housekeeping'
import { applyLocale } from '@/i18n/locale'
import { applyTheme } from '@/lib/theme'
import { installDefaultPolicy } from '@/lib/trusted-types'
import { router } from '@/router'
import './index.css'

installDefaultPolicy()
applyTheme()
applyLocale()
void ensurePersistentStorage()
startBackupHousekeeping(Date.now())
if (import.meta.env.PROD) {
  registerServiceWorker()
}

const root = document.querySelector('#root')
if (root === null) {
  throw new Error('Root element #root not found')
}

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
