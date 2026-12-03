import { type ReactElement, Suspense, useCallback, useState } from 'react'
import { LazyNewTaskDialog } from '@/features/tasks/lazy-dialogs'
import { TaskContent } from './task-content'
import { TaskDetailHost } from '@/features/tasks/detail/task-detail-host'
import { TaskViewSkeleton } from './task-view-skeleton'
import { NewTaskFab, ViewHeader } from './view-header'
import { useTaskView } from './use-task-view'
import type { View } from './views'

export function TaskViewPage({ view }: { view: View }): ReactElement {
  const { byId, projects, today, model } = useTaskView(view)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [newOpen, setNewOpen] = useState(false)
  const openNew = useCallback(() => {
    setNewOpen(true)
  }, [])
  const closeDetail = useCallback(() => {
    setSelectedId(null)
  }, [])
  if (byId === undefined || projects === undefined || model === undefined) {
    return <TaskViewSkeleton />
  }
  const candidate = selectedId === null ? undefined : byId.get(selectedId)
  const selected = candidate?.deleted === undefined ? candidate : undefined
  return (
    <div className="flex min-w-0 flex-1">
      <div className="mx-auto flex w-full max-w-6xl min-w-0 flex-1 flex-col gap-6 px-4 pt-2 pb-32 lg:px-10 lg:py-8">
        <ViewHeader title={model.title} subtitle={model.subtitle} onNewTask={openNew} />
        <TaskContent
          model={model}
          projects={projects}
          today={today}
          selectedId={selectedId}
          detailOpen={selected !== undefined}
          onSelect={setSelectedId}
        />
      </div>
      <TaskDetailHost task={selected} projects={projects} onClose={closeDetail} />
      <NewTaskFab onClick={openNew} />
      {newOpen ? (
        <Suspense fallback={null}>
          <LazyNewTaskDialog open onOpenChange={setNewOpen} projects={projects} defaults={model.quickAdd?.defaults} />
        </Suspense>
      ) : null}
    </div>
  )
}
