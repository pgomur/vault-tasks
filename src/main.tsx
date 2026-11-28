import '@fontsource-variable/inter'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { ensurePersistentStorage } from '@/lib/storage'
import { registerServiceWorker } from '@/lib/sw'
import { applyTheme } from '@/lib/theme'
import { router } from '@/router'
import './index.css'

applyTheme()
void ensurePersistentStorage()
if (import.meta.env.PROD) {
  registerServiceWorker()
}

const root = document.querySelector('#root')
if (root === null) {
  throw new Error('No se encuentra el elemento #root')
}

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
