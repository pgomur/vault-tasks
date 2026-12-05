import type { ReactElement } from 'react'
import { Item } from '@/components/ui/item'
import type { Task } from '@/db/types'
import { cn } from '@/lib/utils'
import { StatusBadge } from '@/features/tasks/shared/status-badge'
import { TaskKeyLabel } from '@/features/tasks/keys/task-key-label'
import { HierarchyBadge } from '@/features/tasks/subtasks/hierarchy-badge'
import { useTaskOpener } from '@/features/tasks/page/use-task-opener'
import { MetaDue } from './due-cell'

export { DueCell } from './due-cell'

function MobileMeta({ task, today }: { task: Task; today: string }): ReactElement {
  return (
    <span className="text-muted-foreground flex flex-wrap items-center gap-2 text-xs lg:hidden">
      <TaskKeyLabel task={task} />
      <StatusBadge status={task.status} />
      <MetaDue task={task} today={today} />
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
            task.trashedAt !== null && 'text-muted-foreground',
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
