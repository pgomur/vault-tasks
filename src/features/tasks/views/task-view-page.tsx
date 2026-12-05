import { type ReactElement, Suspense, useCallback, useState } from 'react'
import { TaskDetailHost } from '@/features/tasks/detail/task-detail-host'
import { LazyNewTaskDialog } from '@/features/tasks/lazy-dialogs'
import { TaskViewBody } from './task-view-body'
import { TaskViewSkeleton } from './task-view-skeleton'
import { useHeaderExtra } from './use-header-extra'
import { useNewTask } from './use-new-task'
import { useTaskView } from './use-task-view'
import { NewTaskFab, ViewHeader } from './view-header'
import type { View } from './views'

export function TaskViewPage({ view }: { view: View }): ReactElement {
  const { byId, projects, today, model } = useTaskView(view)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const newTask = useNewTask()
  const closeDetail = useCallback(() => {
    setSelectedId(null)
  }, [])
  const extra = useHeaderExtra(view.kind, projects)
  if (byId === undefined || projects === undefined || model === undefined) {
    return <TaskViewSkeleton />
  }
  const candidate = selectedId === null ? undefined : byId.get(selectedId)
  const selected = candidate?.deleted === undefined ? candidate : undefined
  return (
    <div className="flex min-w-0 flex-1 lg:h-svh lg:flex-none">
      <div className="mx-auto flex w-full max-w-6xl min-w-0 flex-1 flex-col gap-6 px-4 pt-2 pb-32 lg:min-h-0 lg:px-10 lg:py-8">
        <ViewHeader
          title={model.title}
          subtitle={model.subtitle}
          showToggle={view.kind === 'project' || view.kind === 'tag' || view.kind === 'search'}
          extra={extra}
          onNewTask={newTask.openNew}
        />
        <TaskViewBody
          view={view}
          model={model}
          projects={projects}
          today={today}
          selectedId={selectedId}
          detailOpen={selected !== undefined}
          onSelect={setSelectedId}
          onCreateOn={newTask.openOn}
        />
      </div>
      <TaskDetailHost task={selected} projects={projects} onClose={closeDetail} onOpenTask={setSelectedId} />
      <NewTaskFab calendar={view.kind === 'upcoming'} onClick={newTask.openNew} />
      {newTask.open ? (
        <Suspense fallback={null}>
          <LazyNewTaskDialog
            open
            onOpenChange={newTask.setOpen}
            projects={projects}
            defaults={newTask.defaults ?? model.newTask}
          />
        </Suspense>
      ) : null}
    </div>
  )
}
