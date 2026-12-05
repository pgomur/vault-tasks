import type { ReactElement } from 'react'
import type { Task } from '@/db/types'
import { TaskKeyLabel } from '@/features/tasks/keys/task-key-label'
import { StatusMenu } from '@/features/tasks/shared/status-menu'
import { cn } from '@/lib/utils'
import { TaskLink, type TaskOpenProps } from './task-link-title'

export function SubtaskItem({ task, onOpenTask }: { task: Task } & TaskOpenProps): ReactElement {
  const done = task.status === 'done'
  return (
    <li className="flex items-center gap-2 rounded-lg border py-1.5 pr-1.5 pl-2.5">
      <TaskLink
        task={task}
        onOpenTask={onOpenTask}
        className="group/link focus-visible:ring-ring/50 flex min-w-0 flex-1 items-center gap-2.5 rounded-sm py-0.5 text-left outline-none focus-visible:ring-[3px]"
      >
        <TaskKeyLabel task={task} className="group-hover/link:text-foreground shrink-0" />
        <span
          className={cn(
            'min-w-0 truncate text-sm group-hover/link:underline',
            done && 'text-muted-foreground line-through',
          )}
        >
          {task.title}
        </span>
      </TaskLink>
      <StatusMenu task={task} adaptive />
    </li>
  )
}
