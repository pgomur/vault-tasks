import { type ReactElement, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { emptyTrash } from '@/db/trash'
import { releaseAllBlobs } from '@/lib/download'
import { useTaskSnapshot } from '@/features/tasks/store/task-store'
import { useMessages } from '@/i18n/locale'
import { ConfirmDialog } from './confirm-dialog'
import { useConfirm } from './use-confirm'

export function EmptyTrashButton(): ReactElement {
  const m = useMessages()
  const confirm = useConfirm()
  const total = useTaskSnapshot()?.index.trashed.length ?? 0
  const empty = useCallback(() => {
    confirm.setOpen(false)
    void emptyTrash().then(releaseAllBlobs)
  }, [confirm])
  return (
    <>
      <span className="text-muted-foreground/80 hidden font-normal sm:inline">· {m.trash.autoPurge}</span>
      <Button
        variant="ghost"
        size="sm"
        onClick={confirm.ask}
        className="text-warning hover:text-warning ml-auto h-6 px-2 text-xs"
      >
        {m.trash.empty}
      </Button>
      <ConfirmDialog
        open={confirm.open}
        title={m.trash.emptyTitle}
        body={m.trash.emptyBody(total)}
        action={m.trash.empty}
        onOpenChange={confirm.setOpen}
        onConfirm={empty}
      />
    </>
  )
}
