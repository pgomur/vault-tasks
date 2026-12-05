import type { ReactElement } from 'react'
import type { Project, Task } from '@/db/types'
import { ProjectDot } from '@/features/projects/project-dot'
import { HierarchyBadge } from '@/features/tasks/subtasks/hierarchy-badge'
import { useSubtasks } from '@/features/tasks/subtasks/use-subtasks'
import { useMessages } from '@/i18n/locale'
import { formatDue } from '@/lib/dates'
import { cn } from '@/lib/utils'

interface CardFooterProps {
  task: Task
  project: Project | undefined
  today: string
}

export function CardFooter({ task, project, today }: CardFooterProps): ReactElement | null {
  const m = useMessages()
  const overdue = task.status !== 'done' && task.dueDate !== null && task.dueDate < today
  const subtasks = useSubtasks(task.id)
  if (project === undefined && task.dueDate === null && task.parentId === null && subtasks.length === 0) {
    return null
  }
  return (
    <span className="text-muted-foreground flex items-center gap-2.5 text-xs">
      {project === undefined ? null : (
        <span className="flex min-w-0 items-center gap-1.5">
          <ProjectDot color={project.color} className="size-[7px]" />
          <span className="truncate">{project.name}</span>
        </span>
      )}
      <HierarchyBadge task={task} className="text-xs" />
      {task.dueDate === null ? null : (
        <span className={cn('ml-auto whitespace-nowrap', overdue && 'text-warning')}>
          {formatDue(task.dueDate, today, m.dates)}
        </span>
      )}
    </span>
  )
}
