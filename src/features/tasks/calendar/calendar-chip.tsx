import { type ReactElement, memo } from 'react'
import type { Task } from '@/db/types'
import { useTaskOpener } from '@/features/tasks/page/use-task-opener'
import { STATUS_DOT_CLASS } from '@/features/tasks/shared/task-meta'
import { cn } from '@/lib/utils'
import { useTaskDrag } from './use-task-drag'

interface CalendarChipProps {
  task: Task
  today: string
  selected: boolean
  wrap: boolean
  onSelect: (id: string) => void
}

function CalendarChipView({ task, today, selected, wrap, onSelect }: CalendarChipProps): ReactElement {
  const opener = useTaskOpener(task.id, onSelect)
  const done = task.status === 'done'
  const overdue = !done && task.dueDate !== null && task.dueDate < today
  const onDragStart = useTaskDrag(task.id)
  return (
    <button
      type="button"
      draggable
      onDragStart={onDragStart}
      onClick={opener.onClick}
      onAuxClick={opener.onAuxClick}
      title={task.title}
      className={cn(
        'bg-card hover:bg-accent focus-visible:ring-ring/50 flex w-full min-w-0 cursor-grab gap-1.5 rounded-md border px-1.5 py-0.5 text-left text-xs outline-none focus-visible:ring-[3px] active:cursor-grabbing',
        wrap ? 'items-start py-1 [&>span:first-child]:mt-1' : 'items-center',
        selected && 'border-brand',
        overdue && 'text-warning',
        done && 'text-muted-foreground line-through',
      )}
    >
      <span aria-hidden="true" className={cn('size-1.5 shrink-0 rounded-full', STATUS_DOT_CLASS[task.status])} />
      <span className={wrap ? 'line-clamp-2 wrap-anywhere' : 'truncate'}>{task.title}</span>
    </button>
  )
}

export const CalendarChip = memo(CalendarChipView)
