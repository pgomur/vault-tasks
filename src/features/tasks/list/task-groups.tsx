import { type CSSProperties, type ReactElement, useCallback, useMemo } from 'react'
import { useScrollContainer } from '@/components/virtual-list/scroll-container-context'
import { VirtualContainerList } from '@/components/virtual-list/virtual-container-list'
import { VirtualWindowList } from '@/components/virtual-list/virtual-window-list'
import type { Project, Task } from '@/db/types'
import type { TaskGroup } from '@/features/tasks/views/views'
import { useMessages } from '@/i18n/locale'
import { type TableColumns, type VisibleColumns, visibleColumns } from './columns'
import { TaskRow } from './task-row'

interface TaskGroupsProps {
  groups: TaskGroup[]
  projects: Project[]
  today: string
  selectedId: string | null
  compact: boolean
  columns: TableColumns
  onSelect: (id: string) => void
}

interface LayoutProps {
  columns: VisibleColumns
  gridStyle: CSSProperties
}

function ColumnHeader({ columns, gridStyle }: LayoutProps): ReactElement {
  const m = useMessages()
  return (
    <div
      aria-hidden="true"
      style={gridStyle}
      className="text-muted-foreground bg-background hidden gap-x-3 border-b px-2 pb-2 text-left text-xs font-medium lg:sticky lg:top-0 lg:z-10 lg:grid"
    >
      <span />
      {columns.key ? <span className="pl-5">{m.list.key}</span> : null}
      <span>{m.list.summary}</span>
      {columns.status ? <span>{m.list.status}</span> : null}
      {columns.priority ? <span>{m.list.priorityColumn}</span> : null}
      {columns.project ? <span>{m.list.project}</span> : null}
      {columns.due ? <span>{m.list.due}</span> : null}
    </div>
  )
}

interface GroupProps extends LayoutProps {
  group: TaskGroup
  projectsById: ReadonlyMap<string, Project>
  today: string
  selectedId: string | null
  compact: boolean
  onSelect: (id: string) => void
}

function GroupSection({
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
      <h2 className="text-muted-foreground mb-1 flex gap-1.5 px-1 text-xs font-medium lg:px-2">
        {group.label}
        <span>{group.tasks.length}</span>
      </h2>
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

export function TaskGroups({ groups, projects, columns, compact, ...rest }: TaskGroupsProps): ReactElement {
  const projectsById = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects])
  const visible = useMemo(() => visibleColumns(columns, compact), [columns, compact])
  const gridStyle = useMemo<CSSProperties>(() => ({ gridTemplateColumns: visible.template }), [visible])
  return (
    <div className="flex flex-col gap-5">
      <ColumnHeader columns={visible} gridStyle={gridStyle} />
      {groups.map((group) => (
        <GroupSection
          key={group.id}
          group={group}
          projectsById={projectsById}
          compact={compact}
          columns={visible}
          gridStyle={gridStyle}
          {...rest}
        />
      ))}
    </div>
  )
}
