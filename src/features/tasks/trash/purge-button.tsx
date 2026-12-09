import { Trash2 } from 'lucide-react'
import { type ReactElement, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { purgeTask } from '@/db/trash'
import { releaseAllBlobs } from '@/lib/download'
import { useTaskKey } from '@/features/tasks/keys/task-keys-context'
import { useMessages } from '@/i18n/locale'
import { ConfirmDialog } from './confirm-dialog'
import { useConfirm } from './use-confirm'

export function PurgeButton({ taskId, onPurged }: { taskId: string; onPurged: () => void }): ReactElement {
  const m = useMessages()
  const confirm = useConfirm()
  const key = useTaskKey(taskId)
  const purge = useCallback(() => {
    confirm.setOpen(false)
    onPurged()
    void purgeTask(taskId).then(releaseAllBlobs)
  }, [confirm, onPurged, taskId])
  return (
    <>
      <Button
        size="sm"
        variant="outline"
        onClick={confirm.ask}
        className="text-warning hover:text-warning border-warning/40 hover:bg-warning/10 bg-background h-8 text-xs"
      >
        <Trash2 aria-hidden="true" />
        {m.trash.purge}
      </Button>
      <ConfirmDialog
        open={confirm.open}
        title={m.trash.purgeTitle}
        body={m.trash.purgeBody(key)}
        action={m.trash.purge}
        onOpenChange={confirm.setOpen}
        onConfirm={purge}
      />
    </>
  )
}
