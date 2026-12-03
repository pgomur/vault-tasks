import { type ReactElement, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { deleteTask } from '@/db/tasks'
import { useNow } from '@/hooks/use-now'
import { useMessages } from '@/i18n/locale'
import { formatRelative } from '@/lib/dates'
import type { TaskDetailProps } from './task-detail'

export function DetailFooter({ task, variant, onClose }: Omit<TaskDetailProps, 'projects'>): ReactElement {
  const m = useMessages()
  const now = useNow()
  const remove = useCallback(() => {
    onClose()
    void deleteTask(task.id)
  }, [onClose, task.id])
  if (variant === 'sheet') {
    return (
      <div className="flex gap-2.5">
        <Button variant="outline" size="lg" onClick={remove} className="text-warning hover:text-warning">
          {m.detail.delete}
        </Button>
        <Button size="lg" onClick={onClose} className="flex-1">
          {m.detail.done}
        </Button>
      </div>
    )
  }
  return (
    <div className="mt-auto flex flex-col gap-4">
      <Separator />
      <div className="flex items-center justify-between gap-3">
        <span className="text-muted-foreground text-xs">
          {m.detail.modified(formatRelative(task.updatedAt, now, m.dates))}
        </span>
        <Button variant="ghost" size="sm" onClick={remove} className="text-warning hover:text-warning">
          {m.detail.delete}
        </Button>
      </div>
    </div>
  )
}
