import { ArrowLeft, Trash2 } from 'lucide-react'
import { type ReactElement, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { trashTask } from '@/db/trash'
import type { Task } from '@/db/types'
import { TaskKeyLabel } from '@/features/tasks/keys/task-key-label'
import { useMessages } from '@/i18n/locale'
import { TaskDocumentTitle } from './task-document-title'
import { CopyTaskLinkButton } from './task-link-buttons'

export function TaskPageHeader({ task, onBack }: { task: Task; onBack: () => void }): ReactElement {
  const m = useMessages()
  const remove = useCallback(() => {
    onBack()
    void trashTask(task.id)
  }, [onBack, task.id])
  return (
    <header className="flex items-center justify-between gap-3">
      <TaskDocumentTitle task={task} />
      <div className="flex min-w-0 items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2">
          <ArrowLeft aria-hidden="true" />
          {m.taskPage.back}
        </Button>
        <Separator orientation="vertical" className="data-[orientation=vertical]:h-4" />
        <TaskKeyLabel task={task} className="text-[13px] font-medium" />
      </div>
      <div className="flex items-center gap-1">
        <CopyTaskLinkButton id={task.id} />
        {task.trashedAt === null ? (
          <Button variant="ghost" size="sm" onClick={remove} className="text-warning hover:text-warning">
            <Trash2 aria-hidden="true" />
            {m.detail.delete}
          </Button>
        ) : null}
      </div>
    </header>
  )
}
