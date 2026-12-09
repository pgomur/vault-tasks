import { type ComponentProps, lazy, type ReactElement, Suspense } from 'react'

const ExportDialog = lazy(async () => ({ default: (await import('./ui/export-dialog')).ExportDialog }))
const RenewKeyDialog = lazy(async () => ({ default: (await import('./ui/renew-key-dialog')).RenewKeyDialog }))
const ImportDialog = lazy(async () => ({ default: (await import('./ui/import-dialog')).ImportDialog }))

export function LazyExportDialog(props: ComponentProps<typeof ExportDialog>): ReactElement {
  return (
    <Suspense fallback={null}>
      <ExportDialog {...props} />
    </Suspense>
  )
}

export function LazyImportDialog(props: ComponentProps<typeof ImportDialog>): ReactElement {
  return (
    <Suspense fallback={null}>
      <ImportDialog {...props} />
    </Suspense>
  )
}

export function LazyRenewKeyDialog(props: ComponentProps<typeof RenewKeyDialog>): ReactElement {
  return (
    <Suspense fallback={null}>
      <RenewKeyDialog {...props} />
    </Suspense>
  )
}
