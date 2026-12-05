import type { ReactElement } from 'react'
import { TASK_STATUSES } from '@/db/types'
import { STATUS_DOT_CLASS } from '@/features/tasks/shared/task-meta'
import { EmptyTrashButton } from '@/features/tasks/trash/empty-trash-button'
import type { TaskGroup } from '@/features/tasks/views/views'
import { GroupSelect } from '@/features/tasks/selection/group-select'
import { cn } from '@/lib/utils'

function GroupDot({ id }: { id: string }): ReactElement | null {
  const status = TASK_STATUSES.find((candidate) => candidate === id)
  if (status === undefined) {
    return null
  }
  return <span aria-hidden="true" className={cn('size-2 rounded-full', STATUS_DOT_CLASS[status])} />
}

export function GroupHeading({ group }: { group: TaskGroup }): ReactElement {
  return (
    <h2 className="text-muted-foreground mb-1 flex items-center gap-1.5 px-1 text-xs font-medium lg:px-2">
      <GroupSelect group={group} />
      <GroupDot id={group.id} />
      {group.label}
      <span>{group.tasks.length}</span>
      {group.id === 'trashed' ? <EmptyTrashButton /> : null}
    </h2>
  )
}
