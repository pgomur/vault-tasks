import { type ReactElement, useCallback, useRef } from 'react'
import type { Task } from '@/db/types'
import { STATUS_DOT_CLASS } from '@/features/tasks/shared/task-meta'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { dayLabel } from '../calendar-dates'
import { DayAddButton, DayNumber } from '../day-actions'
import { DayTasks } from '../day-tasks'
import { useDayDrop } from '../use-day-drop'

interface DayCellProps {
  date: string
  tasks: readonly Task[]
  muted: boolean
  picked: boolean
  limit: number
  onPick: (date: string) => void
}

const MAX_DOTS = 3

function MobileDots({ tasks }: { tasks: readonly Task[] }): ReactElement {
  return (
    <span aria-hidden="true" className="flex justify-center gap-0.5 lg:hidden">
      {tasks.slice(0, MAX_DOTS).map((task) => (
        <span key={task.id} className={cn('size-1.5 rounded-full', STATUS_DOT_CLASS[task.status])} />
      ))}
    </span>
  )
}

export function DayCell({ date, tasks, muted, picked, limit, onPick }: DayCellProps): ReactElement {
  const m = useMessages()
  const cell = useRef<HTMLDivElement>(null)
  const over = useDayDrop(cell, date)
  const pick = useCallback(() => {
    onPick(date)
  }, [onPick, date])
  return (
    <div
      ref={cell}
      className={cn(
        'relative flex min-h-0 min-w-0 flex-col gap-1 overflow-hidden border-t border-l p-1 lg:p-1.5 [&:nth-child(-n+7)]:border-t-0 [&:nth-child(7n+1)]:border-l-0',
        muted && 'bg-muted/30 text-muted-foreground',
        over && 'bg-accent ring-brand ring-2 ring-inset',
        picked && 'bg-accent lg:bg-transparent',
      )}
    >
      <div className="flex items-center justify-between">
        <DayNumber date={date} />
        <DayAddButton date={date} className="text-muted-foreground/70 hover:text-foreground hidden lg:inline-flex" />
      </div>
      <div className="hidden min-h-0 lg:block">
        <DayTasks date={date} tasks={tasks} limit={limit} />
      </div>
      <MobileDots tasks={tasks} />
      <button
        type="button"
        onClick={pick}
        aria-label={`${dayLabel(date, m.dates.locale)}: ${tasks.length}`}
        aria-pressed={picked}
        className="absolute inset-0 lg:hidden"
      />
    </div>
  )
}
