import { type ReactElement, useEffect, useMemo } from 'react'
import { markLeftForTask } from '@/features/tasks/filters/return-filter'
import { useTaskSnapshot } from '@/features/tasks/store/task-store'
import { useProjects } from '@/features/tasks/store/use-data'
import { TaskViewSkeleton } from '@/features/tasks/views/task-view-skeleton'
import { findTaskByKey } from './find-task'
import { TaskNotFound } from './task-not-found'
import { TaskPageView } from './task-page-view'
import { useGoBack } from './use-go-back'

export function TaskPage({ taskKey }: { taskKey: string }): ReactElement {
  const snapshot = useTaskSnapshot()
  const projects = useProjects()
  const goBack = useGoBack()
  useEffect(() => {
    markLeftForTask()
  }, [])
  const task = useMemo(
    () => (snapshot === undefined ? undefined : findTaskByKey(snapshot.byId.values(), taskKey)),
    [snapshot, taskKey],
  )
  if (snapshot === undefined || projects === undefined) {
    return <TaskViewSkeleton />
  }
  return (
    <div className="flex min-w-0 flex-1">
      {task === undefined ? (
        <TaskNotFound onBack={goBack} />
      ) : (
        <TaskPageView task={task} projects={projects} onBack={goBack} />
      )}
    </div>
  )
}
