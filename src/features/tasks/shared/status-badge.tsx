import type { ReactElement } from 'react'
import { Badge } from '@/components/ui/badge'
import type { TaskStatus } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { STATUS_BADGE_CLASS } from './task-meta'

export function StatusBadge({ status, className }: { status: TaskStatus; className?: string }): ReactElement {
  const m = useMessages()
  return (
    <Badge
      className={cn(
        'h-5 rounded-[5px] border-transparent px-1.5 text-[10px] font-semibold tracking-wide uppercase lg:h-[22px] lg:rounded-md lg:px-2 lg:text-[11px]',
        STATUS_BADGE_CLASS[status],
        className,
      )}
    >
      {m.status[status]}
    </Badge>
  )
}
