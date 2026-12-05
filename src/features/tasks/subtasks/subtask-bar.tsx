import { type CSSProperties, type ReactElement, useMemo } from 'react'
import type { Task, TaskStatus } from '@/db/types'
import { STATUS_DOT_CLASS } from '@/features/tasks/shared/task-meta'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'

const SEGMENTS: readonly TaskStatus[] = ['done', 'review', 'doing', 'todo']

interface Segment {
  status: TaskStatus
  count: number
  style: CSSProperties
}

function segmentsOf(subtasks: readonly Task[]): Segment[] {
  return SEGMENTS.map((status) => {
    const count = subtasks.filter((subtask) => subtask.status === status).length
    return { status, count, style: { width: `${(count / Math.max(subtasks.length, 1)) * 100}%` } }
  })
}

export function SubtaskBar({ subtasks }: { subtasks: readonly Task[] }): ReactElement {
  const m = useMessages()
  const segments = useMemo(() => segmentsOf(subtasks), [subtasks])
  const label = segments
    .filter(({ count }) => count > 0)
    .map(({ status, count }) => `${m.status[status]}: ${count}`)
    .join(', ')
  return (
    <div>
      <div aria-hidden="true" className="bg-muted flex h-1.5 w-full gap-px overflow-hidden rounded-full">
        {segments
          .filter(({ status, count }) => count > 0 && status !== 'todo')
          .map((segment) => (
            <span
              key={segment.status}
              title={`${m.status[segment.status]}: ${segment.count}`}
              style={segment.style}
              className={cn('h-full', STATUS_DOT_CLASS[segment.status])}
            />
          ))}
      </div>
      <span className="sr-only">{label}</span>
    </div>
  )
}
