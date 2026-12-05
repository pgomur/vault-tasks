import type { ReactElement } from 'react'
import type { Task } from '@/db/types'
import { useNow } from '@/hooks/use-now'
import { useMessages } from '@/i18n/locale'
import { formatRelative } from '@/lib/dates'

export function TaskModified({ task }: { task: Task }): ReactElement {
  const m = useMessages()
  const now = useNow()
  return (
    <p className="text-muted-foreground text-xs">{m.detail.modified(formatRelative(task.updatedAt, now, m.dates))}</p>
  )
}
