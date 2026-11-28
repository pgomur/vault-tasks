import { Flag } from 'lucide-react'
import type { ReactElement } from 'react'
import type { Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { priorityTextClass } from './priority'

interface PriorityFlagProps {
  task: Task
  className?: string
  iconClassName: string
}

export function PriorityFlag({ task, className, iconClassName }: PriorityFlagProps): ReactElement {
  const m = useMessages()
  const visible = task.priority > 0 && task.status !== 'done'
  return (
    <span className={cn(priorityTextClass(task.priority), className)}>
      {visible ? (
        <>
          <Flag className={iconClassName} aria-hidden="true" />
          <span className="sr-only">{m.list.priority(task.priority)}</span>
        </>
      ) : null}
    </span>
  )
}
