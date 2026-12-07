import { type ReactElement, useRef } from 'react'
import type { Project, Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { useCalendar } from '../calendar-context'
import { dayLabel } from '../calendar-dates'
import { useDayDrop } from '../use-day-drop'
import { useRowVariant } from './use-row-variant'
import { RowHeader } from './week-row-header'
import { WeekTasks } from './week-tasks'

interface WeekRowProps {
  date: string
  tasks: readonly Task[]
  projects: readonly Project[]
}

const NONE: Task[] = []

function WeekRow({ date, tasks, projects }: WeekRowProps): ReactElement {
  const m = useMessages()
  const { today } = useCalendar()
  const row = useRef<HTMLElement>(null)
  const over = useDayDrop(row, date)
  const variant = useRowVariant(row)
  return (
    <section
      ref={row}
      aria-label={dayLabel(date, m.dates.locale)}
      className={cn(
        'flex flex-col gap-2 rounded-xl border p-2.5 lg:min-h-16 lg:flex-1 lg:basis-0 lg:flex-row lg:items-stretch lg:gap-4 lg:overflow-hidden',
        date === today && 'border-brand/40 bg-brand/5',
        over && 'bg-accent ring-brand ring-2 ring-inset',
      )}
    >
      <RowHeader date={date} short={variant === 'line'} />
      <WeekTasks date={date} tasks={tasks} projects={projects} variant={variant} />
    </section>
  )
}

interface WeekViewProps {
  days: readonly string[]
  byDay: ReadonlyMap<string, Task[]>
  projects: readonly Project[]
}

export function WeekView({ days, byDay, projects }: WeekViewProps): ReactElement {
  return (
    <div className="flex min-w-0 flex-col gap-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-1">
      {days.map((date) => (
        <WeekRow key={date} date={date} tasks={byDay.get(date) ?? NONE} projects={projects} />
      ))}
    </div>
  )
}
