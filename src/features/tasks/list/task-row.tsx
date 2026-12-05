import { type CSSProperties, type ReactElement, memo } from 'react'
import type { Project, Task } from '@/db/types'
import { TaskKeyLabel } from '@/features/tasks/keys/task-key-label'
import { PriorityFlag } from '@/features/tasks/shared/priority-flag'
import { StatusMenu } from '@/features/tasks/shared/status-menu'
import { cn } from '@/lib/utils'
import type { VisibleColumns } from './columns'
import { RowSelect } from '@/features/tasks/selection/row-select'
import { PriorityCell, ProjectCell } from './task-row-cells'
import { DueCell, RowTitle } from './task-row-title'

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
  return (
    <div
      style={gridStyle}
      className={cn(
        'flex items-start border-b pl-1 lg:grid lg:items-center lg:gap-x-3 lg:rounded-lg lg:border-0 lg:px-2',
        selected && 'lg:bg-accent',
      )}
    >
      <RowSelect task={task} />
      {columns.key ? <TaskKeyLabel task={task} className="hidden lg:flex" /> : null}
      <RowTitle task={task} today={today} onSelect={onSelect} />
      {columns.status ? (
        <span className="hidden lg:block">
          <StatusMenu task={task} />
        </span>
      ) : null}
      {columns.priority ? <PriorityCell task={task} /> : null}
      {columns.project ? <ProjectCell project={project} /> : null}
      {columns.due ? (
        <span className="text-muted-foreground hidden text-xs lg:block">
          <DueCell task={task} today={today} />
        </span>
      ) : null}
      <PriorityFlag task={task} className="flex h-11 items-center justify-end pr-2 lg:hidden" iconClassName="size-4" />
    </div>
  )
}

export const TaskRow = memo(TaskRowView)
