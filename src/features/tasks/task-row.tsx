import { type ReactElement, memo, useCallback } from 'react'
import type { Project, Task } from '@/db/types'
import { ProjectDot } from '@/features/projects/project-dot'
import { useMessages } from '@/i18n/locale'
import { formatDue } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { PriorityFlag } from './priority-flag'
import { StatusBadge } from './status-badge'
import { TaskCheck } from './task-check'
import { TaskKeyLabel } from './task-key-label'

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

function isOverdue(task: Task, today: string): boolean {
  return task.status !== 'done' && task.dueDate !== null && task.dueDate < today
}

function DueText({ task, today }: { task: Task; today: string }): ReactElement | null {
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
    </span>
  )
}

function RowTitle({ task, today, onSelect }: { task: Task; today: string; onSelect: () => void }): ReactElement {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex min-h-11 min-w-0 flex-1 cursor-pointer flex-col gap-1.5 py-3 pr-3 text-left lg:flex-row lg:items-center lg:gap-2 lg:py-2 lg:pr-0"
    >
      <span className={cn('lg:truncate', task.status === 'done' && 'text-muted-foreground line-through')}>
        {task.title}
      </span>
      {task.tags.map((tag) => (
        <span key={tag} className="text-muted-foreground hidden shrink-0 text-[11px] lg:inline">
          #{tag}
        </span>
      ))}
      <MobileMeta task={task} today={today} />
    </button>
  )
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
