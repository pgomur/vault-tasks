import { type ReactElement, Suspense, useCallback, useState } from 'react'
import { HomeChartsSlot } from '@/features/tasks/home/home-charts-slot'
import { useHomeHeaderExtra } from '@/features/tasks/home/use-home-header-extra'
import { LazyNewTaskDialog } from '@/features/tasks/lazy-dialogs'
import { TaskContent } from './task-content'
import { TaskDetailHost } from '@/features/tasks/detail/task-detail-host'
import { TaskViewSkeleton } from './task-view-skeleton'
import { NewTaskFab, ViewHeader } from './view-header'
import { useTaskView } from './use-task-view'
import { type View, viewKey } from './views'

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
  const isHome = view.kind === 'home'
  const extra = useHomeHeaderExtra(isHome, projects)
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
          showToggle={!isHome}
          extra={extra}
          onNewTask={openNew}
        />
        {isHome ? <HomeChartsSlot /> : null}
        <TaskContent
          key={viewKey(view)}
          view={view}
          model={model}
          projects={projects}
          today={today}
          allowBoard={!isHome}
          selectedId={selectedId}
          detailOpen={selected !== undefined}
          onSelect={setSelectedId}
        />
      </div>
      <TaskDetailHost task={selected} projects={projects} onClose={closeDetail} />
      <NewTaskFab onClick={openNew} />
      {newOpen ? (
        <Suspense fallback={null}>
          <LazyNewTaskDialog open onOpenChange={setNewOpen} projects={projects} defaults={model.newTask} />
        </Suspense>
      ) : null}
    </div>
  )
}
