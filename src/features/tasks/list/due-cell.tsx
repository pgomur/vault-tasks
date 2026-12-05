import type { ReactElement } from 'react'
import type { Task } from '@/db/types'
import { TrashLeft } from '@/features/tasks/trash/trash-left'
import { useMessages } from '@/i18n/locale'
import { formatDue } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { EmptyCell } from './task-row-cells'

function isOverdue(task: Task, today: string): boolean {
  return task.status !== 'done' && task.dueDate !== null && task.dueDate < today
}

function DueText({ task, today }: { task: Task; today: string }): ReactElement | null {
  const m = useMessages()
  if (task.dueDate === null) {
    return null
  }
  return (
    <span className={cn('whitespace-nowrap', isOverdue(task, today) && 'text-warning')}>
      {formatDue(task.dueDate, today, m.dates)}
    </span>
  )
}

export function MetaDue({ task, today }: { task: Task; today: string }): ReactElement | null {
  if (task.trashedAt !== null) {
    return <TrashLeft trashedAt={task.trashedAt} />
  }
  return <DueText task={task} today={today} />
}

export function DueCell({ task, today }: { task: Task; today: string }): ReactElement {
  if (task.trashedAt !== null) {
    return <TrashLeft trashedAt={task.trashedAt} short />
  }
  return task.dueDate === null ? <EmptyCell /> : <DueText task={task} today={today} />
}
