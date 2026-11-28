import { type ChangeEvent, type ReactElement, useCallback } from 'react'
import { setTaskStatus, updateTask } from '@/db/tasks'
import { TASK_STATUSES, TASK_TYPES, type Task, type TaskStatus, type TaskType } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { fieldLabelClass, selectClass } from './form-styles'
import { STATUS_BADGE_CLASS } from './task-meta'

function isStatus(value: string): value is TaskStatus {
  return TASK_STATUSES.some((status) => status === value)
}

function isType(value: string): value is TaskType {
  return TASK_TYPES.some((type) => type === value)
}

function StatusSelect({ task }: { task: Task }): ReactElement {
  const m = useMessages()
  const onStatus = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      if (isStatus(event.target.value)) {
        void setTaskStatus(task.id, event.target.value)
      }
    },
    [task.id],
  )
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`status-${task.id}`} className={fieldLabelClass}>
        {m.detail.status}
      </label>
      <select
        id={`status-${task.id}`}
        value={task.status}
        onChange={onStatus}
        className={cn(selectClass, 'h-11 border-transparent font-semibold lg:h-9', STATUS_BADGE_CLASS[task.status])}
      >
        {TASK_STATUSES.map((status) => (
          <option key={status} value={status}>
            {m.status[status]}
          </option>
        ))}
      </select>
    </div>
  )
}

function TypeSelect({ task }: { task: Task }): ReactElement {
  const m = useMessages()
  const onType = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      if (isType(event.target.value)) {
        void updateTask(task.id, { type: event.target.value })
      }
    },
    [task.id],
  )
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`type-${task.id}`} className={fieldLabelClass}>
        {m.detail.type}
      </label>
      <select id={`type-${task.id}`} value={task.type} onChange={onType} className={cn(selectClass, 'h-11 lg:h-9')}>
        {TASK_TYPES.map((type) => (
          <option key={type} value={type}>
            {m.types[type]}
          </option>
        ))}
      </select>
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
