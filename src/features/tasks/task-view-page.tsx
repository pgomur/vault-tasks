import { type ReactElement, Suspense, useCallback, useMemo, useState } from 'react'
import { useMessages } from '@/i18n/locale'
import { todayISO } from '@/lib/dates'
import { LazyNewTaskDialog } from './lazy-dialogs'
import { TaskContent } from './task-content'
import { TaskDetailHost } from './task-detail-host'
import { useTaskSnapshot } from './task-store'
import { useProjects } from './use-data'
import { NewTaskFab, ViewHeader } from './view-header'
import { type View, buildView } from './views'

function useTaskView(view: View) {
  const snapshot = useTaskSnapshot()
  const projects = useProjects()
  const today = todayISO()
  const m = useMessages()
  const index = snapshot?.index
  const model = useMemo(
    () => (index === undefined || projects === undefined ? undefined : buildView(view, index, projects, today, m)),
    [view, index, projects, today, m],
  )
  return { byId: snapshot?.byId, projects, today, model }
}

export function TaskViewPage({ view }: { view: View }): ReactElement | null {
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
    return null
  }
  const candidate = selectedId === null ? undefined : byId.get(selectedId)
  const selected = candidate?.deleted === undefined ? candidate : undefined
  return (
    <div className="flex min-w-0 flex-1">
      <main className="mx-auto flex w-full max-w-6xl min-w-0 flex-1 flex-col gap-6 px-4 pt-2 pb-32 lg:px-10 lg:py-8">
        <ViewHeader title={model.title} subtitle={model.subtitle} onNewTask={openNew} />
        <TaskContent
          model={model}
          projects={projects}
          today={today}
          selectedId={selectedId}
          detailOpen={selected !== undefined}
          onSelect={setSelectedId}
        />
      </main>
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
