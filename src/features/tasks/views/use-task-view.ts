import { useMemo } from 'react'
import type { Project, Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { todayISO } from '@/lib/dates'
import { useTaskSnapshot } from '@/features/tasks/store/task-store'
import { useProjects } from '@/features/tasks/store/use-data'
import { type View, type ViewModel, buildView } from './views'

export interface TaskViewData {
  byId: ReadonlyMap<string, Task> | undefined
  projects: Project[] | undefined
  today: string
  model: ViewModel | undefined
}

export function useTaskView(view: View): TaskViewData {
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
