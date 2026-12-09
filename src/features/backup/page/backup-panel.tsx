import { Download, Upload } from 'lucide-react'
import type { ReactElement } from 'react'
import { useMessages } from '@/i18n/locale'
import { BackupAction } from './backup-action'
import { BackupDialogs } from './backup-dialogs'
import { RecoveryKeyCard } from './recovery-key-card'
import { UndoImportCard } from './undo-import-card'
import { useDialogState } from './use-dialog-state'
import { useLaunchFile } from './use-launch-file'

const EXPORT_ICON = <Download aria-hidden="true" className="size-5" />
const IMPORT_ICON = <Upload aria-hidden="true" className="size-5" />

export function BackupPanel(): ReactElement {
  const m = useMessages()
  const exporting = useDialogState()
  const importing = useDialogState()
  const renewing = useDialogState()
  const [launched, clearLaunched] = useLaunchFile()
  return (
    <section aria-label={m.pages.backupsTitle} className="flex flex-col gap-3">
      <BackupAction icon={EXPORT_ICON} title={m.pages.exportTitle} body={m.pages.exportBody} onClick={exporting.show} />
      <BackupAction icon={IMPORT_ICON} title={m.pages.importTitle} body={m.pages.importBody} onClick={importing.show} />
      <UndoImportCard />
      <RecoveryKeyCard onRenew={renewing.show} />
      <BackupDialogs
        exporting={exporting}
        importing={importing}
        renewing={renewing}
        launched={launched}
        clearLaunched={clearLaunched}
      />
    </section>
  )
}
