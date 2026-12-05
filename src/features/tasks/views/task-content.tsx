import type { ReactElement } from 'react'
import type { Project } from '@/db/types'
import { TaskBoard } from '@/features/tasks/board/task-board'
import { FilterToolbar } from '@/features/tasks/filters/filter-toolbar'
import { useTaskFilter } from '@/features/tasks/filters/use-task-filter'
import { useMessages } from '@/i18n/locale'
import { useViewMode } from '@/lib/view-mode'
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

export function TaskContent({ view, model, allowBoard, detailOpen, ...shared }: TaskContentProps): ReactElement {
  const m = useMessages()
  const mode = useViewMode()
  const { columns, filters } = useTableOptions(view)
  const { filter, setFilter, model: shown, active } = useTaskFilter(model, filters, viewKey(view))
  const toolbar = (
    <FilterToolbar
      filter={filter}
      onChange={setFilter}
      projects={shared.projects}
      visible={filters}
      today={shared.today}
    />
  )
  if (allowBoard && mode === 'board') {
    return (
      <>
        {toolbar}
        <TaskBoard tasks={shown.tasks} {...shared} />
      </>
    )
  }
  return (
    <>
      {toolbar}
      <TaskListBody
        groups={shown.groups}
        emptyText={active ? m.filters.noResults : model.emptyText}
        compact={detailOpen}
        columns={columns}
        {...shared}
      />
    </>
  )
}
