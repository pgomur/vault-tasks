import type { ReactElement } from 'react'
import { useMessages } from '@/i18n/locale'
import { DesktopScrollArea } from '@/components/virtual-list/scroll-container'
import type { Project } from '@/db/types'
import type { TableColumns } from '@/features/tasks/list/columns'
import { TaskGroups } from '@/features/tasks/list/task-groups'
import { TaskEmpty } from './task-empty'
import type { TaskGroup } from './views'

interface TaskListBodyProps {
  groups: TaskGroup[]
  emptyText: string
  filtered: boolean
  projects: Project[]
  today: string
  selectedId: string | null
  compact: boolean
  columns: TableColumns
  onSelect: (id: string | null) => void
}

export function TaskListBody({ groups, emptyText, filtered, ...rest }: TaskListBodyProps): ReactElement {
  const m = useMessages()
  return (
    <DesktopScrollArea className="lg:-mx-2 lg:px-2">
      {groups.length === 0 ? (
        <TaskEmpty text={filtered ? m.filters.noResults : emptyText} />
      ) : (
        <TaskGroups groups={groups} {...rest} />
      )}
    </DesktopScrollArea>
  )
}
