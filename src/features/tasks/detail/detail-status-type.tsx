import { type ReactElement, useCallback } from 'react'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { setTaskStatus, updateTask } from '@/db/tasks'
import { TASK_STATUSES, TASK_TYPES, type Task, type TaskStatus, type TaskType } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { STATUS_BADGE_CLASS, STATUS_DOT_CLASS, STATUS_SELECT_CLASS } from '@/features/tasks/shared/task-meta'
import { TypeIcon } from '@/features/tasks/shared/type-icon'

const TRIGGER = 'w-full data-[size=default]:h-11 lg:data-[size=default]:h-9'

function isStatus(value: string): value is TaskStatus {
  return TASK_STATUSES.some((status) => status === value)
}

function isType(value: string): value is TaskType {
  return TASK_TYPES.some((type) => type === value)
}

function StatusSelect({ task }: { task: Task }): ReactElement {
  const m = useMessages()
  const onValueChange = useCallback(
    (value: string) => {
      if (isStatus(value)) {
        void setTaskStatus(task.id, value)
      }
    },
    [task.id],
  )
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={`status-${task.id}`} className="text-muted-foreground text-xs">
        {m.detail.status}
      </Label>
      <Select value={task.status} onValueChange={onValueChange}>
        <SelectTrigger
          id={`status-${task.id}`}
          className={cn(
            TRIGGER,
            'border-transparent font-semibold shadow-none [&_svg:not([class*=text-])]:text-current',
            STATUS_BADGE_CLASS[task.status],
            STATUS_SELECT_CLASS[task.status],
          )}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {TASK_STATUSES.map((status) => (
            <SelectItem key={status} value={status}>
              <span aria-hidden="true" className={cn('size-2 rounded-full', STATUS_DOT_CLASS[status])} />
              {m.status[status]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

function TypeSelect({ task }: { task: Task }): ReactElement {
  const m = useMessages()
  const onValueChange = useCallback(
    (value: string) => {
      if (isType(value)) {
        void updateTask(task.id, { type: value })
      }
    },
    [task.id],
  )
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={`type-${task.id}`} className="text-muted-foreground text-xs">
        {m.detail.type}
      </Label>
      <Select value={task.type} onValueChange={onValueChange}>
        <SelectTrigger id={`type-${task.id}`} className={TRIGGER}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {TASK_TYPES.map((type) => (
            <SelectItem key={type} value={type}>
              <TypeIcon type={type} decorative />
              {m.types[type]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export function StatusTypeFields({ task }: { task: Task }): ReactElement {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      <StatusSelect task={task} />
      <TypeSelect task={task} />
    </div>
  )
}
