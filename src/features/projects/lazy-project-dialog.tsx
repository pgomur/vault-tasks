import { lazy } from 'react'

export const LazyProjectDialog = lazy(async () => ({
  default: (await import('./project-dialog')).ProjectDialog,
}))
