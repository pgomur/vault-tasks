import type { ReactElement } from 'react'
import type { TaskStatus } from '@/db/types'
import { cn } from '@/lib/utils'
import { useMessages } from '@/i18n/locale'
import { STATUS_BADGE_CLASS } from './task-meta'

export function StatusBadge({ status, className }: { status: TaskStatus; className?: string }): ReactElement {
  const m = useMessages()
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center rounded-[5px] px-1.5 text-[10px] font-semibold tracking-wide whitespace-nowrap uppercase lg:h-[22px] lg:rounded-md lg:px-2 lg:text-[11px]',
        STATUS_BADGE_CLASS[status],
        className,
      )}
    >
      {m.status[status]}
    </span>
  )
}
