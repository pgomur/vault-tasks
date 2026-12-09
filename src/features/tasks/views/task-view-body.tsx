import type { ReactElement } from 'react'
import type { Project } from '@/db/types'
import { LazyCalendarView } from '@/features/tasks/calendar/lazy-calendar-view'
import { useCalendarMode } from '@/features/tasks/calendar/calendar-mode'
import { HomeChartsSlot } from '@/features/tasks/home/home-charts-slot'
import { TaskContent } from './task-content'
import { type View, type ViewModel, viewKey } from './views'

interface TaskViewBodyProps {
  view: View
  model: ViewModel
  projects: Project[]
  today: string
  selectedId: string | null
  detailOpen: boolean
  onSelect: (id: string | null) => void
  onCreateOn: (date: string) => void
}

export function TaskViewBody({ view, model, detailOpen, onCreateOn, ...shared }: TaskViewBodyProps): ReactElement {
  const calendarMode = useCalendarMode()
  if (view.kind === 'upcoming') {
    return (
      <LazyCalendarView
        mode={calendarMode}
        projects={shared.projects}
        today={shared.today}
        selectedId={shared.selectedId}
        onSelect={shared.onSelect}
        onCreate={onCreateOn}
      />
    )
  }
  return (
    <>
      {view.kind === 'home' ? <HomeChartsSlot /> : null}
      <TaskContent
        key={viewKey(view)}
        view={view}
        model={model}
        allowBoard={view.kind === 'project' || view.kind === 'tag' || view.kind === 'search'}
        detailOpen={detailOpen}
        {...shared}
      />
    </>
  )
}
