import type { ReactElement } from 'react'
import type { Task } from '@/db/types'
import { cn } from '@/lib/utils'
import { useTaskKey } from './task-keys-context'
import { TypeIcon } from '@/features/tasks/shared/type-icon'

export function TaskKeyLabel({ task, className }: { task: Task; className?: string }): ReactElement {
  const key = useTaskKey(task.id)
  return (
    <span
      className={cn(
        'text-muted-foreground flex items-center gap-1.5 text-xs whitespace-nowrap tabular-nums',
        className,
      )}
    >
      <TypeIcon type={task.type} />
      {key}
    </span>
  )
}
