import { type ReactElement, memo } from 'react'
import type { Project, Task } from '@/db/types'
import { TaskKeyLabel } from '@/features/tasks/keys/task-key-label'
import { useTaskOpener } from '@/features/tasks/page/use-task-opener'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { useCalendar } from './calendar-context'
import { CardMeta, CardTitle, CardTop, StatusDot } from './calendar-card-meta'
import { useTaskDrag } from './use-task-drag'

export type CardVariant = 'list' | 'row' | 'tight' | 'line'

interface CalendarCardProps {
  task: Task
  project: Project | undefined
  selected: boolean
  onSelect: (id: string) => void
  className?: string
  variant?: CardVariant
}

const LAYOUT: Record<CardVariant, string> = {
  list: 'flex-col gap-1.5 p-2',
  row: 'flex-col gap-1.5 p-2',
  tight: 'flex-col gap-1 p-1.5',
  line: 'flex-row items-center gap-1.5 px-2 py-1.5',
}

function CardBody({ task, project, variant }: { task: Task; project: Project | undefined; variant: CardVariant }) {
  const m = useMessages()
  const { today } = useCalendar()
  if (variant === 'line') {
    return (
      <>
        <StatusDot task={task} />
        <span className="sr-only">{m.status[task.status]}</span>
        <span className="flex min-w-0 flex-1">
          <CardTitle task={task} today={today} clamp={false} />
        </span>
        <TaskKeyLabel task={task} className="shrink-0 text-[11px]" />
      </>
    )
  }
  return (
    <>
      <CardTop task={task} />
      <CardTitle task={task} today={today} clamp={variant === 'list'} />
      {variant === 'tight' ? null : <CardMeta task={task} project={project} />}
    </>
  )
}

function CalendarCardView({
  task,
  project,
  selected,
  onSelect,
  className,
  variant = 'list',
}: CalendarCardProps): ReactElement {
  const opener = useTaskOpener(task.id, onSelect)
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
        'bg-card hover:bg-accent focus-visible:ring-ring/50 flex w-full min-w-0 shrink-0 cursor-grab rounded-lg border text-left outline-none focus-visible:ring-[3px] active:cursor-grabbing',
        LAYOUT[variant],
        selected && 'border-brand',
        className,
      )}
    >
      <CardBody task={task} project={project} variant={variant} />
    </button>
  )
}

export const CalendarCard = memo(CalendarCardView)
