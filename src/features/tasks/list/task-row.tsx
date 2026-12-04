import { type CSSProperties, type ReactElement, memo, useCallback } from 'react'
import type { Project, Task } from '@/db/types'
import { TaskKeyLabel } from '@/features/tasks/keys/task-key-label'
import { PriorityFlag } from '@/features/tasks/shared/priority-flag'
import { StatusBadge } from '@/features/tasks/shared/status-badge'
import { cn } from '@/lib/utils'
import type { VisibleColumns } from './columns'
import { TaskCheck } from './task-check'
import { EmptyCell, PriorityCell, ProjectCell } from './task-row-cells'
import { DueText, RowTitle } from './task-row-title'

interface TaskRowProps {
  task: Task
  project: Project | undefined
  today: string
  selected: boolean
  columns: VisibleColumns
  gridStyle: CSSProperties
  onSelect: (id: string) => void
}

function TaskRowView({ task, project, today, selected, columns, gridStyle, onSelect }: TaskRowProps): ReactElement {
  const select = useCallback(() => {
    onSelect(task.id)
  }, [onSelect, task.id])
  return (
    <div
      style={gridStyle}
      className={cn(
        'flex items-start border-b lg:grid lg:items-center lg:gap-x-3 lg:rounded-lg lg:border-0 lg:px-2',
        selected && 'lg:bg-accent',
      )}
    >
      <TaskCheck task={task} />
      {columns.key ? <TaskKeyLabel task={task} className="hidden lg:flex" /> : null}
      <RowTitle task={task} today={today} onSelect={select} />
      {columns.status ? (
        <span className="hidden lg:block">
          <StatusBadge status={task.status} />
        </span>
      ) : null}
      {columns.priority ? <PriorityCell task={task} /> : null}
      {columns.project ? <ProjectCell project={project} /> : null}
      {columns.due ? (
        <span className="text-muted-foreground hidden text-xs lg:block">
          {task.dueDate === null ? <EmptyCell /> : <DueText task={task} today={today} />}
        </span>
      ) : null}
      <PriorityFlag task={task} className="flex h-11 items-center justify-end pr-2 lg:hidden" iconClassName="size-4" />
    </div>
  )
}

export const TaskRow = memo(TaskRowView)
