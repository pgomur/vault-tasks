import { type CSSProperties, type ReactElement, useCallback, useMemo } from 'react'
import type { Project } from '@/db/types'
import type { TaskGroup } from '@/features/tasks/views/views'
import { type TableColumns, visibleColumns } from './columns'
import { useSelection } from '@/features/tasks/selection/selection-context'
import { ColumnHeader } from './column-header'
import { GroupSection } from './group-section'

interface TaskGroupsProps {
  groups: TaskGroup[]
  projects: Project[]
  today: string
  selectedId: string | null
  compact: boolean
  columns: TableColumns
  onSelect: (id: string) => void
}

function useRowOpen(onSelect: (id: string) => void): (id: string) => void {
  const { mode, toggle } = useSelection()
  return useCallback(
    (id: string) => {
      if (mode) {
        toggle(id, false)
      } else {
        onSelect(id)
      }
    },
    [mode, toggle, onSelect],
  )
}

export function TaskGroups({ groups, projects, columns, compact, onSelect, ...rest }: TaskGroupsProps): ReactElement {
  const projectsById = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects])
  const selection = useSelection()
  const onOpen = useRowOpen(onSelect)
  const visible = useMemo(
    () => visibleColumns(columns, compact, selection.enabled),
    [columns, compact, selection.enabled],
  )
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
          onSelect={onOpen}
          {...rest}
        />
      ))}
    </div>
  )
}
