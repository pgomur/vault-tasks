import { Flag } from 'lucide-react'
import type { ReactElement } from 'react'
import type { Project, Task } from '@/db/types'
import { ProjectDot } from '@/features/projects/project-dot'
import { TaskKeyLabel } from '@/features/tasks/keys/task-key-label'
import { priorityLabel, priorityTextClass } from '@/features/tasks/shared/priority'
import { STATUS_DOT_CLASS } from '@/features/tasks/shared/task-meta'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'

export function CardMeta({ task, project }: { task: Task; project: Project | undefined }): ReactElement {
  const m = useMessages()
  return (
    <span className="text-muted-foreground flex min-w-0 items-center gap-3 text-[11px]">
      <span className="flex min-w-0 items-center gap-1.5">
        {project === undefined ? null : <ProjectDot color={project.color} className="size-[7px]" />}
        <span className="truncate">{project?.name ?? m.calendar.noProject}</span>
      </span>
      {task.priority === 0 ? null : (
        <span className={cn('flex shrink-0 items-center gap-1 font-medium', priorityTextClass(task.priority))}>
          <Flag aria-hidden="true" className="size-3" />
          {priorityLabel(task.priority, m.priority.noPriority, m.priority)}
        </span>
      )}
    </span>
  )
}

export function StatusDot({ task }: { task: Task }): ReactElement {
  return <span aria-hidden="true" className={cn('size-1.5 shrink-0 rounded-full', STATUS_DOT_CLASS[task.status])} />
}

export function CardTop({ task }: { task: Task }): ReactElement {
  const m = useMessages()
  return (
    <span className="flex items-center justify-between gap-2">
      <TaskKeyLabel task={task} className="text-[11px]" />
      <span className="text-muted-foreground flex items-center gap-1 text-[11px]">
        <StatusDot task={task} />
        {m.status[task.status]}
      </span>
    </span>
  )
}

interface CardTitleProps {
  task: Task
  today: string
  clamp: boolean
}

export function CardTitle({ task, today, clamp }: CardTitleProps): ReactElement {
  const done = task.status === 'done'
  const overdue = !done && task.dueDate !== null && task.dueDate < today
  return (
    <span
      className={cn(
        'min-w-0 text-sm leading-snug font-medium',
        clamp ? 'line-clamp-2 wrap-anywhere' : 'truncate',
        overdue && 'text-warning',
        done && 'text-muted-foreground line-through',
      )}
    >
      {task.title}
    </span>
  )
}
