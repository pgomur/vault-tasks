import { type CSSProperties, type ReactElement, useCallback } from 'react'
import { useScrollContainer } from '@/components/virtual-list/scroll-container-context'
import { VirtualContainerList } from '@/components/virtual-list/virtual-container-list'
import { VirtualWindowList } from '@/components/virtual-list/virtual-window-list'
import type { Project, Task } from '@/db/types'
import type { TaskGroup } from '@/features/tasks/views/views'
import type { VisibleColumns } from './columns'
import { GroupHeading } from './group-heading'
import { TaskRow } from './task-row'

interface LayoutProps {
  columns: VisibleColumns
  gridStyle: CSSProperties
}

export interface GroupProps extends LayoutProps {
  group: TaskGroup
  projectsById: ReadonlyMap<string, Project>
  today: string
  selectedId: string | null
  compact: boolean
  onSelect: (id: string) => void
}

export function GroupSection({
  group,
  projectsById,
  today,
  selectedId,
  compact,
  onSelect,
  ...layout
}: GroupProps): ReactElement {
  const scrollElement = useScrollContainer()
  const { columns, gridStyle } = layout
  const renderItem = useCallback(
    (task: Task) => (
      <TaskRow
        task={task}
        project={task.projectId === null ? undefined : projectsById.get(task.projectId)}
        today={today}
        selected={task.id === selectedId}
        columns={columns}
        gridStyle={gridStyle}
        onSelect={onSelect}
      />
    ),
    [projectsById, today, selectedId, columns, gridStyle, onSelect],
  )
  const estimateSize = compact ? 44 : 46
  return (
    <section aria-label={group.label} className="flex flex-col">
      <GroupHeading group={group} />
      {scrollElement === null ? (
        <VirtualWindowList items={group.tasks} estimateSize={estimateSize} renderItem={renderItem} />
      ) : (
        <VirtualContainerList
          items={group.tasks}
          estimateSize={estimateSize}
          renderItem={renderItem}
          scrollElement={scrollElement}
        />
      )}
    </section>
  )
}
