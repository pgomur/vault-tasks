import { Flag } from 'lucide-react'
import type { ReactElement } from 'react'
import type { Project, Task } from '@/db/types'
import { ProjectDot } from '@/features/projects/project-dot'
import { priorityLabel, priorityTextClass } from '@/features/tasks/shared/priority'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'

export function EmptyCell(): ReactElement {
  return <span className="text-muted-foreground/60">—</span>
}

export function ProjectCell({ project }: { project: Project | undefined }): ReactElement {
  return (
    <span className="text-muted-foreground hidden min-w-0 items-center gap-1.5 text-xs lg:flex">
      {project === undefined ? (
        <EmptyCell />
      ) : (
        <>
          <ProjectDot color={project.color} className="size-[7px]" />
          <span className="truncate">{project.name}</span>
        </>
      )}
    </span>
  )
}

export function PriorityCell({ task }: { task: Task }): ReactElement {
  const m = useMessages()
  return (
    <span
      className={cn(
        'hidden items-center gap-1 text-xs font-medium lg:flex',
        task.status === 'done' ? 'text-muted-foreground' : priorityTextClass(task.priority),
      )}
    >
      {task.priority === 0 ? (
        <EmptyCell />
      ) : (
        <>
          <Flag aria-hidden="true" className="size-3.5 shrink-0" />
          {priorityLabel(task.priority, m.priority.noPriority, m.priority)}
        </>
      )}
    </span>
  )
}
