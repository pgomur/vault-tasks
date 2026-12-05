import { type ReactElement, useMemo } from 'react'
import type { Project } from '@/db/types'
import { FilterToolbar } from '@/features/tasks/filters/filter-toolbar'
import { useTaskFilter } from '@/features/tasks/filters/use-task-filter'
import { useMessages } from '@/i18n/locale'
import { CalendarBody } from './calendar-body'
import { type CalendarActions, CalendarContext } from './calendar-context'
import { groupByDay } from './calendar-tasks'
import { useCalendarModel } from './use-calendar-tasks'
import { useCalendarRange } from './use-calendar-range'

const FILTERS = { status: true, priority: false, type: false, project: true, date: false }

interface CalendarViewProps extends CalendarActions {
  mode: 'month' | 'week'
  projects: Project[]
}

export function CalendarView({ mode, projects, ...actions }: CalendarViewProps): ReactElement {
  const m = useMessages()
  const range = useCalendarRange(mode, actions.today, m.dates.locale)
  const model = useCalendarModel(range.days[0] ?? actions.today, range.days.at(-1) ?? actions.today)
  const { filter, setFilter, model: shown } = useTaskFilter(model, FILTERS, `calendar:${mode}`)
  const byDay = useMemo(() => groupByDay(shown.tasks), [shown.tasks])
  const undated = useMemo(() => shown.tasks.filter((task) => task.dueDate === null), [shown.tasks])
  return (
    <CalendarContext value={actions}>
      <FilterToolbar
        filter={filter}
        onChange={setFilter}
        projects={projects}
        visible={FILTERS}
        today={actions.today}
        placeholder={mode === 'month' ? m.calendar.searchMonth : m.calendar.searchWeek}
      />
      <CalendarBody mode={mode} range={range} byDay={byDay} undated={undated} projects={projects} />
    </CalendarContext>
  )
}
