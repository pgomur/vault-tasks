import { CornerLeftUp } from 'lucide-react'
import type { ReactElement } from 'react'
import type { Task } from '@/db/types'
import { useTaskKey } from '@/features/tasks/keys/task-keys-context'
import { useMessages } from '@/i18n/locale'
import { TaskLinkTitle, type TaskOpenProps } from './task-link-title'
import { useTask } from './use-subtasks'

export function ParentLink({ task, onOpenTask }: { task: Task } & TaskOpenProps): ReactElement | null {
  const m = useMessages()
  const parent = useTask(task.parentId)
  const key = useTaskKey(task.parentId ?? task.id)
  if (parent === undefined) {
    return null
  }
  return (
    <p className="text-muted-foreground flex min-w-0 items-center gap-1.5 text-xs">
      <CornerLeftUp aria-hidden="true" className="size-3.5 shrink-0" />
      <span className="shrink-0">
        {m.detail.subtaskOf} {key}
      </span>
      <span aria-hidden="true">·</span>
      <TaskLinkTitle task={parent} onOpenTask={onOpenTask} className="text-foreground text-xs" />
    </p>
  )
}
