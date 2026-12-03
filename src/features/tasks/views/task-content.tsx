import type { ReactElement } from 'react'
import { ListChecks } from 'lucide-react'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia } from '@/components/ui/empty'
import type { Project } from '@/db/types'
import { useViewMode } from '@/lib/view-mode'
import { QuickAdd } from './quick-add'
import { TaskBoard } from '@/features/tasks/board/task-board'
import { TaskGroups } from '@/features/tasks/list/task-groups'
import type { ViewModel } from './views'

interface TaskContentProps {
  model: ViewModel
  projects: Project[]
  today: string
  selectedId: string | null
  detailOpen: boolean
  onSelect: (id: string | null) => void
}

export function TaskContent({
  model,
  projects,
  today,
  selectedId,
  detailOpen,
  onSelect,
}: TaskContentProps): ReactElement {
  const mode = useViewMode()
  if (mode === 'board') {
    return (
      <TaskBoard tasks={model.tasks} projects={projects} today={today} selectedId={selectedId} onSelect={onSelect} />
    )
  }
  return (
    <>
      {model.quickAdd === null ? null : <QuickAdd config={model.quickAdd} />}
      {model.groups.length === 0 ? (
        <Empty className="flex-none border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ListChecks aria-hidden="true" />
            </EmptyMedia>
            <EmptyDescription>{model.emptyText}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <TaskGroups
          groups={model.groups}
          projects={projects}
          today={today}
          selectedId={selectedId}
          compact={detailOpen}
          onSelect={onSelect}
        />
      )}
    </>
  )
}
