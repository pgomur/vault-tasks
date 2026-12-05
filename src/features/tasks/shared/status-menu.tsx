import { type ReactElement, useCallback } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { setTaskStatus } from '@/db/tasks'
import { TASK_STATUSES, type Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { StatusBadge } from './status-badge'
import { STATUS_DOT_CLASS } from './task-meta'

interface StatusMenuProps {
  task: Task
  adaptive?: boolean
  className?: string
}

export function StatusMenu({ task, adaptive = false, className }: StatusMenuProps): ReactElement {
  const m = useMessages()
  const onValueChange = useCallback(
    (value: string) => {
      const status = TASK_STATUSES.find((candidate) => candidate === value)
      if (status !== undefined && status !== task.status) {
        void setTaskStatus(task.id, status)
      }
    },
    [task.id, task.status],
  )
  if (task.trashedAt !== null) {
    return <StatusBadge status={task.status} />
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={m.list.statusOf(task.title, m.status[task.status])}
        className={cn(
          'focus-visible:ring-ring/50 flex shrink-0 cursor-pointer items-center rounded-md outline-none hover:opacity-80 focus-visible:ring-[3px]',
          className,
        )}
      >
        {adaptive ? (
          <span className={cn('m-1.5 size-2.5 rounded-full @xs:hidden', STATUS_DOT_CLASS[task.status])} />
        ) : null}
        <StatusBadge status={task.status} className={cn(adaptive && 'hidden @xs:inline-flex')} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-44">
        <DropdownMenuRadioGroup value={task.status} onValueChange={onValueChange}>
          {TASK_STATUSES.map((status) => (
            <DropdownMenuRadioItem key={status} value={status}>
              <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full', STATUS_DOT_CLASS[status])} />
              {m.status[status]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
