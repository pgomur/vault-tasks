import type { ReactElement } from 'react'
import type { Project } from '@/db/types'
import { TaskBoard } from '@/features/tasks/board/task-board'
import { FilterToolbar } from '@/features/tasks/filters/filter-toolbar'
import { useTaskFilter } from '@/features/tasks/filters/use-task-filter'
import { SelectModeButton, SelectionScope } from '@/features/tasks/selection/selection-scope'
import { useShownViewMode } from '@/lib/view-mode'
import { TaskListBody } from './task-list-body'
import { useTableOptions } from './use-table-options'
import { type View, type ViewModel, viewKey } from './views'

interface TaskContentProps {
  view: View
  model: ViewModel
  projects: Project[]
  today: string
  allowBoard: boolean
  selectedId: string | null
  detailOpen: boolean
  onSelect: (id: string | null) => void
}

const MODE_BUTTON = <SelectModeButton />
const SELECTABLE = new Set<View['kind']>(['all', 'project', 'tag', 'search'])

export function TaskContent({ view, model, allowBoard, detailOpen, ...shared }: TaskContentProps): ReactElement {
  const mode = useShownViewMode()
  const { columns, filters } = useTableOptions(view)
  const { filter, setFilter, model: shown, active } = useTaskFilter(model, filters, viewKey(view))
  const board = allowBoard && mode === 'board'
  const toolbar = (
    <FilterToolbar
      filter={filter}
      onChange={setFilter}
      projects={shared.projects}
      visible={filters}
      today={shared.today}
      trashed={view.kind === 'all'}
      extra={board ? undefined : MODE_BUTTON}
    />
  )
  if (board) {
    return (
      <>
        {toolbar}
        <TaskBoard tasks={shown.tasks} {...shared} />
      </>
    )
  }
  return (
    <SelectionScope groups={shown.groups} enabled={SELECTABLE.has(view.kind)} projects={shared.projects}>
      {toolbar}
      <TaskListBody
        groups={shown.groups}
        emptyText={model.emptyText}
        filtered={active}
        compact={detailOpen}
        columns={columns}
        {...shared}
      />
    </SelectionScope>
  )
}
