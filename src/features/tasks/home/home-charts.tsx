import { type ReactElement, useMemo } from 'react'
import { useTaskSnapshot } from '@/features/tasks/store/task-store'
import { useProjects } from '@/features/tasks/store/use-data'
import { useMessages } from '@/i18n/locale'
import { todayISO } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { completionsByDay, pendingByProject } from './activity'
import { CompletedChart } from './completed-chart'
import { useHomeSettings } from './home-settings-store'
import { ProjectChart } from './project-chart'

const NO_PROJECTS: never[] = []

export function HomeCharts(): ReactElement {
  const m = useMessages()
  const snapshot = useTaskSnapshot()
  const projects = useProjects() ?? NO_PROJECTS
  const { charts, completedDays, projectIds, projectLimit } = useHomeSettings()
  const today = todayISO()
  const days = useMemo(
    () => (snapshot === undefined ? [] : completionsByDay(snapshot.index.done, today, completedDays)),
    [snapshot, today, completedDays],
  )
  const loads = useMemo(
    () =>
      snapshot === undefined
        ? []
        : pendingByProject(snapshot.aggregates.byProject, snapshot.aggregates.pending, projects, {
            noProject: m.home.noProject,
            projectIds,
            limit: projectLimit,
          }),
    [snapshot, projects, m, projectIds, projectLimit],
  )
  return (
    <section
      aria-label={m.home.activity}
      className={cn('order-last grid gap-4 lg:order-none', charts.completed && charts.projects && 'lg:grid-cols-2')}
    >
      {charts.completed ? <CompletedChart days={days} /> : null}
      {charts.projects ? <ProjectChart loads={loads} /> : null}
    </section>
  )
}
