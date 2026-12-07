import type { ReactElement } from 'react'
import type { Project, Task } from '@/db/types'
import { CalendarToolbar } from './toolbar/calendar-toolbar'
import { MobileDayList } from './mobile-day-list'
import { MonthView } from './month/month-view'
import { UndatedPanel } from './undated-panel'
import type { CalendarRange } from './use-calendar-range'
import { WeekView } from './week/week-view'

interface CalendarBodyProps {
  mode: 'month' | 'week'
  range: CalendarRange
  byDay: ReadonlyMap<string, Task[]>
  undated: readonly Task[]
  projects: readonly Project[]
}

const NONE: Task[] = []

export function CalendarBody({ mode, range, byDay, undated, projects }: CalendarBodyProps): ReactElement {
  return (
    <div className="flex flex-col gap-3 lg:min-h-0 lg:flex-1">
      <CalendarToolbar
        title={range.title}
        anchor={range.anchor}
        onGo={mode === 'month' ? range.goTo : undefined}
        onPrevious={range.previous}
        onToday={range.goToday}
        onNext={range.next}
      />
      <div className="flex flex-col gap-4 lg:min-h-0 lg:flex-1 lg:flex-row lg:gap-3">
        {mode === 'month' ? (
          <MonthView anchor={range.anchor} days={range.days} byDay={byDay} picked={range.picked} onPick={range.pick} />
        ) : (
          <WeekView days={range.days} byDay={byDay} projects={projects} />
        )}
        {mode === 'month' ? <MobileDayList date={range.picked} tasks={byDay.get(range.picked) ?? NONE} /> : null}
        <UndatedPanel tasks={undated} projects={projects} />
      </div>
    </div>
  )
}
