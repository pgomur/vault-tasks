import { type DragEvent, type ReactElement, memo, useCallback } from 'react'
import { Item } from '@/components/ui/item'
import type { Project, Task } from '@/db/types'
import { cn } from '@/lib/utils'
import { PriorityFlag } from '@/features/tasks/shared/priority-flag'
import { TaskKeyLabel } from '@/features/tasks/keys/task-key-label'
import { CardFooter } from './board-card-footer'
import { useTaskOpener } from '@/features/tasks/page/use-task-opener'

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

function BoardCardView({ task, project, today, selected, onSelect }: BoardCardProps): ReactElement {
  const opener = useTaskOpener(task.id, onSelect)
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
      <button
        type="button"
        title={task.title}
        draggable
        onDragStart={onDragStart}
        onClick={opener.onClick}
        onAuxClick={opener.onAuxClick}
      >
        <CardHeader task={task} />
        <span
          className={cn(
            'line-clamp-2 text-base leading-snug wrap-anywhere',
            task.status === 'done' && 'text-muted-foreground line-through',
          )}
        >
          {task.title}
        </span>
        <CardFooter task={task} project={project} today={today} />
      </button>
    </Item>
  )
}

export const BoardCard = memo(BoardCardView)
