import { RotateCcw, Trash2 } from 'lucide-react'
import type { ReactElement } from 'react'
import { ConfirmDialog } from '@/features/tasks/trash/confirm-dialog'
import { useConfirm } from '@/features/tasks/trash/use-confirm'
import { useMessages } from '@/i18n/locale'
import { BarButton } from './bar-button'
import type { Bulk } from './use-bulk'

const TRASH_ICON = <Trash2 aria-hidden="true" />
const RESTORE_ICON = <RotateCcw aria-hidden="true" />

export function TrashAction({ bulk }: { bulk: Bulk }): ReactElement {
  const m = useMessages()
  return (
    <BarButton
      icon={TRASH_ICON}
      label={m.selection.trash}
      onClick={bulk.trash}
      className="text-warning hover:text-warning h-8 gap-1.5 px-2"
    />
  )
}

export function DeletedActions({ bulk }: { bulk: Bulk }): ReactElement {
  const m = useMessages()
  const confirm = useConfirm()
  return (
    <>
      <BarButton icon={RESTORE_ICON} label={m.selection.restore} onClick={bulk.restore} />
      <BarButton
        icon={TRASH_ICON}
        label={m.selection.erase}
        onClick={confirm.ask}
        className="text-warning hover:text-warning h-8 gap-1.5 px-2"
      />
      <ConfirmDialog
        open={confirm.open}
        title={m.selection.eraseTitle(bulk.trashed.length)}
        body={m.selection.eraseBody}
        action={m.selection.erase}
        onOpenChange={confirm.setOpen}
        onConfirm={bulk.erase}
      />
    </>
  )
}
