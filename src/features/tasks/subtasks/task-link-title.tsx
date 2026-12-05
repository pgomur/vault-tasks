import { Link } from '@tanstack/react-router'
import { type ReactElement, type ReactNode, useCallback, useMemo } from 'react'
import type { Task } from '@/db/types'
import { useTaskKey } from '@/features/tasks/keys/task-keys-context'
import { cn } from '@/lib/utils'

export interface TaskOpenProps {
  onOpenTask?: (id: string) => void
}

interface TaskLinkProps extends TaskOpenProps {
  task: Task
  className?: string
  children: ReactNode
}

export function TaskLink({ task, onOpenTask, className, children }: TaskLinkProps): ReactElement {
  const key = useTaskKey(task.id)
  const params = useMemo(() => ({ key }), [key])
  const open = useCallback(() => {
    onOpenTask?.(task.id)
  }, [onOpenTask, task.id])
  if (onOpenTask !== undefined) {
    return (
      <button type="button" onClick={open} className={className}>
        {children}
      </button>
    )
  }
  return (
    <Link to="/tasks/$key" params={params} className={className}>
      {children}
    </Link>
  )
}

const TITLE =
  'min-w-0 flex-1 truncate text-left text-sm hover:underline focus-visible:underline focus-visible:outline-none'

export function TaskLinkTitle({
  task,
  onOpenTask,
  className,
}: { task: Task; className?: string } & TaskOpenProps): ReactElement {
  return (
    <TaskLink task={task} onOpenTask={onOpenTask} className={cn(TITLE, className)}>
      {task.title}
    </TaskLink>
  )
}
