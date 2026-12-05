import type { ReactElement } from 'react'
import { Item } from '@/components/ui/item'
import type { Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { formatDue } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { StatusBadge } from '@/features/tasks/shared/status-badge'
import { TaskKeyLabel } from '@/features/tasks/keys/task-key-label'
import { HierarchyBadge } from '@/features/tasks/subtasks/hierarchy-badge'
import { useTaskOpener } from '@/features/tasks/page/use-task-opener'

function isOverdue(task: Task, today: string): boolean {
  return task.status !== 'done' && task.dueDate !== null && task.dueDate < today
}

export function DueText({ task, today }: { task: Task; today: string }): ReactElement | null {
  const m = useMessages()
  if (task.dueDate === null) {
    return null
  }
  return (
    <span className={cn('whitespace-nowrap', isOverdue(task, today) && 'text-warning')}>
      {formatDue(task.dueDate, today, m.dates)}
    </span>
  )
}

function MobileMeta({ task, today }: { task: Task; today: string }): ReactElement {
  return (
    <span className="text-muted-foreground flex flex-wrap items-center gap-2 text-xs lg:hidden">
      <TaskKeyLabel task={task} />
      <StatusBadge status={task.status} />
      <DueText task={task} today={today} />
      <HierarchyBadge task={task} />
    </span>
  )
}

interface RowTitleProps {
  task: Task
  today: string
  onSelect: (id: string) => void
}

export function RowTitle({ task, today, onSelect }: RowTitleProps): ReactElement {
  const opener = useTaskOpener(task.id, onSelect)
  return (
    <Item
      asChild
      size="sm"
      className="min-h-11 min-w-0 flex-1 cursor-pointer flex-col flex-nowrap items-start gap-1.5 rounded-none border-0 px-0 py-3 pr-3 text-left text-base focus-visible:rounded-md lg:flex-row lg:items-center lg:gap-2 lg:py-2 lg:pr-0"
    >
      <button type="button" onClick={opener.onClick} onAuxClick={opener.onAuxClick}>
        <span
          className={cn(
            'max-lg:line-clamp-2 max-lg:wrap-anywhere lg:truncate',
            task.status === 'done' && 'text-muted-foreground line-through',
          )}
        >
          {task.title}
        </span>
        <HierarchyBadge task={task} className="hidden lg:inline-flex" />
        {task.tags.map((tag) => (
          <span key={tag} className="text-muted-foreground hidden shrink-0 text-[11px] lg:inline">
            #{tag}
          </span>
        ))}
        <MobileMeta task={task} today={today} />
      </button>
    </Item>
  )
}
