import { CornerDownRight, ListChecks } from 'lucide-react'
import type { ReactElement } from 'react'
import { subtaskProgress } from '@/db/subtasks'
import type { Task } from '@/db/types'
import { useTaskKey } from '@/features/tasks/keys/task-keys-context'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { useSubtasks, useTask } from './use-subtasks'

const BADGE = 'text-muted-foreground inline-flex shrink-0 items-center gap-1 text-[11px] tabular-nums'

function ParentBadge({ parentId, className }: { parentId: string; className?: string }): ReactElement {
  const m = useMessages()
  const key = useTaskKey(parentId)
  const parent = useTask(parentId)
  return (
    <span
      title={parent === undefined ? undefined : `${m.detail.subtaskOf} ${key}: ${parent.title}`}
      className={cn(BADGE, className)}
    >
      <CornerDownRight aria-hidden="true" className="size-3.5" />
      <span className="sr-only">{m.detail.subtaskOf}</span>
      {key}
    </span>
  )
}

function ProgressBadge({ task, className }: { task: Task; className?: string }): ReactElement | null {
  const m = useMessages()
  const { done, total } = subtaskProgress(useSubtasks(task.id))
  if (total === 0) {
    return null
  }
  return (
    <span
      title={`${m.detail.subtasks}: ${m.detail.subtaskProgress(done, total)}`}
      className={cn(BADGE, done === total && 'text-status-done-dot', className)}
    >
      <ListChecks aria-hidden="true" className="size-3.5" />
      <span className="sr-only">{m.detail.subtasks}:</span>
      {done}/{total}
    </span>
  )
}

export function HierarchyBadge({ task, className }: { task: Task; className?: string }): ReactElement | null {
  return task.parentId === null ? (
    <ProgressBadge task={task} className={className} />
  ) : (
    <ParentBadge parentId={task.parentId} className={className} />
  )
}
