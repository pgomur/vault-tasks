import { type ReactElement, useCallback } from 'react'
import { LazyExportDialog, LazyImportDialog, LazyRenewKeyDialog } from '../lazy-dialogs'
import type { DialogState } from './use-dialog-state'

interface BackupDialogsProps {
  exporting: DialogState
  renewing: DialogState
  importFile: Blob | null
  importOpen: boolean
  onImportClosed: () => void
}

export function BackupDialogs({
  exporting,
  renewing,
  importFile,
  importOpen,
  onImportClosed,
}: BackupDialogsProps): ReactElement {
  const { onOpenChange: setRenewOpen } = renewing
  const { show: showExport } = exporting
  const onImportOpenChange = useCallback(
    (open: boolean) => {
      if (!open) {
        onImportClosed()
      }
    },
    [onImportClosed],
  )
  const exportNow = useCallback(() => {
    setRenewOpen(false)
    showExport()
  }, [setRenewOpen, showExport])
  return (
    <>
      {exporting.mounted ? <LazyExportDialog open={exporting.open} onOpenChange={exporting.onOpenChange} /> : null}
      {importFile === null ? null : (
        <LazyImportDialog open={importOpen} initialFile={importFile} onOpenChange={onImportOpenChange} />
      )}
      {renewing.mounted ? (
        <LazyRenewKeyDialog open={renewing.open} onOpenChange={renewing.onOpenChange} onExportNow={exportNow} />
      ) : null}
    </>
  )
}
