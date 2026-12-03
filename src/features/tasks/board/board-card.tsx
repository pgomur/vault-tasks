import { type DragEvent, type ReactElement, memo, useCallback } from 'react'
import { Item } from '@/components/ui/item'
import type { Project, Task } from '@/db/types'
import { ProjectDot } from '@/features/projects/project-dot'
import { useMessages } from '@/i18n/locale'
import { formatDue } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { PriorityFlag } from '@/features/tasks/shared/priority-flag'
import { TaskKeyLabel } from '@/features/tasks/keys/task-key-label'

export const DRAG_TYPE = 'application/x-vault-task'

interface BoardCardProps {
  task: Task
  project: Project | undefined
  today: string
  selected: boolean
  onSelect: (id: string) => void
}

function CardHeader({ task }: { task: Task }): ReactElement {
  return (
    <span className="flex items-center justify-between gap-2">
      <TaskKeyLabel task={task} />
      <PriorityFlag task={task} iconClassName="size-3.5" />
    </span>
  )
}

function CardFooter({ task, project, today }: Omit<BoardCardProps, 'selected' | 'onSelect'>): ReactElement | null {
  const m = useMessages()
  const overdue = task.status !== 'done' && task.dueDate !== null && task.dueDate < today
  if (project === undefined && task.dueDate === null) {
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
      {task.dueDate === null ? null : (
        <span className={cn('ml-auto whitespace-nowrap', overdue && 'text-warning')}>
          {formatDue(task.dueDate, today, m.dates)}
        </span>
      )}
    </span>
  )
}

function BoardCardView({ task, project, today, selected, onSelect }: BoardCardProps): ReactElement {
  const select = useCallback(() => {
    onSelect(task.id)
  }, [onSelect, task.id])
  const onDragStart = useCallback(
    (event: DragEvent<HTMLButtonElement>) => {
      event.dataTransfer.setData(DRAG_TYPE, task.id)
      event.dataTransfer.effectAllowed = 'move'
    },
    [task.id],
  )
  return (
    <Item
      asChild
      variant="outline"
      size="sm"
      className={cn(
        'bg-card hover:bg-accent/50 w-full cursor-grab flex-col flex-nowrap items-stretch gap-2 rounded-xl p-3.5 text-left shadow-xs active:cursor-grabbing lg:rounded-[10px] lg:p-3',
        selected && 'border-brand',
      )}
    >
      <button type="button" draggable onDragStart={onDragStart} onClick={select}>
        <CardHeader task={task} />
        <span className={cn('text-base leading-snug', task.status === 'done' && 'text-muted-foreground line-through')}>
          {task.title}
        </span>
        <CardFooter task={task} project={project} today={today} />
      </button>
    </Item>
  )
}

export const BoardCard = memo(BoardCardView)
