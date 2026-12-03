import { type ReactElement, memo, useCallback } from 'react'
import type { Project, Task } from '@/db/types'
import { ProjectDot } from '@/features/projects/project-dot'
import { cn } from '@/lib/utils'
import { PriorityFlag } from '@/features/tasks/shared/priority-flag'
import { StatusBadge } from '@/features/tasks/shared/status-badge'
import { TaskCheck } from './task-check'
import { DueText, RowTitle } from './task-row-title'
import { TaskKeyLabel } from '@/features/tasks/keys/task-key-label'

export const WIDE_COLUMNS = 'lg:grid-cols-[32px_92px_minmax(0,1fr)_112px_112px_64px_20px]'
export const COMPACT_COLUMNS = 'lg:grid-cols-[32px_92px_minmax(0,1fr)_112px_20px]'

interface TaskRowProps {
  task: Task
  project: Project | undefined
  today: string
  selected: boolean
  compact: boolean
  onSelect: (id: string) => void
}

function ProjectCell({ project }: { project: Project | undefined }): ReactElement {
  return (
    <span className="text-muted-foreground hidden min-w-0 items-center gap-1.5 text-xs lg:flex">
      {project === undefined ? null : (
        <>
          <ProjectDot color={project.color} className="size-[7px]" />
          <span className="truncate">{project.name}</span>
        </>
      )}
    </span>
  )
}

function TaskRowView({ task, project, today, selected, compact, onSelect }: TaskRowProps): ReactElement {
  const select = useCallback(() => {
    onSelect(task.id)
  }, [onSelect, task.id])
  return (
    <div
      className={cn(
        'flex items-start border-b lg:grid lg:items-center lg:gap-x-3 lg:rounded-lg lg:border-0 lg:px-2',
        compact ? COMPACT_COLUMNS : WIDE_COLUMNS,
        selected && 'lg:bg-accent',
      )}
    >
      <TaskCheck task={task} />
      <TaskKeyLabel task={task} className="hidden lg:flex" />
      <RowTitle task={task} today={today} onSelect={select} />
      <span className="hidden lg:block">
        <StatusBadge status={task.status} />
      </span>
      {compact ? null : <ProjectCell project={project} />}
      {compact ? null : (
        <span className="text-muted-foreground hidden text-xs lg:block">
          <DueText task={task} today={today} />
        </span>
      )}
      <PriorityFlag
        task={task}
        className="flex h-11 items-center justify-end pr-2 lg:h-auto lg:pr-0"
        iconClassName="size-4"
      />
    </div>
  )
}

export const TaskRow = memo(TaskRowView)
