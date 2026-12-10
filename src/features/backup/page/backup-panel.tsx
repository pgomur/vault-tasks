import { Download, Upload } from 'lucide-react'
import type { ReactElement } from 'react'
import { useMessages } from '@/i18n/locale'
import { BackupAction } from './backup-action'
import { BackupDialogs } from './backup-dialogs'
import { RecoveryKeyCard } from './recovery-key-card'
import { UndoImportCard } from './undo-import-card'
import { useDialogState } from './use-dialog-state'
import { useImportFile } from './use-import-file'

const EXPORT_ICON = <Download aria-hidden="true" className="size-5" />
const IMPORT_ICON = <Upload aria-hidden="true" className="size-5" />

export function BackupPanel(): ReactElement {
  const m = useMessages()
  const exporting = useDialogState()
  const renewing = useDialogState()
  const importFile = useImportFile()
  return (
    <section aria-label={m.pages.backupsTitle} className="flex flex-col gap-3">
      <BackupAction icon={EXPORT_ICON} title={m.pages.exportTitle} body={m.pages.exportBody} onClick={exporting.show} />
      <BackupAction
        icon={IMPORT_ICON}
        title={m.pages.importTitle}
        body={m.pages.importBody}
        onClick={importFile.pick}
      />
      <input
        ref={importFile.input}
        type="file"
        accept=".vtsk,application/x-vtsk"
        className="sr-only"
        tabIndex={-1}
        aria-label={m.vault.chooseFile}
        onChange={importFile.onPicked}
      />
      <UndoImportCard />
      <RecoveryKeyCard onRenew={renewing.show} />
      <BackupDialogs
        exporting={exporting}
        renewing={renewing}
        importFile={importFile.file}
        importOpen={importFile.open}
        onImportClosed={importFile.clear}
      />
    </section>
  )
}
