import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import type { Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { CalendarChip } from './cards/calendar-chip'
import { useCalendar } from './calendar-context'
import { dayLabel } from './calendar-dates'

export function ChipList({ tasks, wrap = false }: { tasks: readonly Task[]; wrap?: boolean }): ReactElement {
  const { today, selectedId, onSelect } = useCalendar()
  return (
    <>
      {tasks.map((task) => (
        <CalendarChip
          key={task.id}
          task={task}
          today={today}
          selected={task.id === selectedId}
          wrap={wrap}
          onSelect={onSelect}
        />
      ))}
    </>
  )
}

export function DayTasks({
  date,
  tasks,
  limit,
}: {
  date: string
  tasks: readonly Task[]
  limit: number
}): ReactElement {
  const m = useMessages()
  const visible = tasks.length > limit ? tasks.slice(0, limit - 1) : tasks
  const hidden = tasks.length - visible.length
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <ChipList tasks={visible} />
      {hidden === 0 ? null : (
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" className="text-muted-foreground h-5 justify-start px-1.5 text-xs">
              {m.calendar.more(hidden)}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="flex w-64 flex-col gap-1.5 p-2">
            <p className="text-muted-foreground px-1 text-xs font-medium">{dayLabel(date, m.dates.locale)}</p>
            <ChipList tasks={tasks} />
          </PopoverContent>
        </Popover>
      )}
    </div>
  )
}
