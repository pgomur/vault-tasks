import { type ReactElement, useCallback } from 'react'
import { LazyExportDialog, LazyImportDialog, LazyRenewKeyDialog } from '../lazy-dialogs'
import type { DialogState } from './use-dialog-state'

interface BackupDialogsProps {
  exporting: DialogState
  importing: DialogState
  renewing: DialogState
  launched: Blob | null
  clearLaunched: () => void
}

export function BackupDialogs({
  exporting,
  importing,
  renewing,
  launched,
  clearLaunched,
}: BackupDialogsProps): ReactElement {
  const { onOpenChange: setImportOpen } = importing
  const { onOpenChange: setRenewOpen } = renewing
  const { show: showExport } = exporting
  const onImportOpenChange = useCallback(
    (open: boolean) => {
      setImportOpen(open)
      if (!open) {
        clearLaunched()
      }
    },
    [clearLaunched, setImportOpen],
  )
  const exportNow = useCallback(() => {
    setRenewOpen(false)
    showExport()
  }, [setRenewOpen, showExport])
  return (
    <>
      {exporting.mounted ? <LazyExportDialog open={exporting.open} onOpenChange={exporting.onOpenChange} /> : null}
      {importing.mounted || launched !== null ? (
        <LazyImportDialog
          open={importing.open || launched !== null}
          initialFile={launched}
          onOpenChange={onImportOpenChange}
        />
      ) : null}
      {renewing.mounted ? (
        <LazyRenewKeyDialog open={renewing.open} onOpenChange={renewing.onOpenChange} onExportNow={exportNow} />
      ) : null}
    </>
  )
}
