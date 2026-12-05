import { Plus } from 'lucide-react'
import { type ReactElement, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import type { Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { useCalendar } from './calendar-context'
import { dayLabel } from './calendar-dates'
import { ChipList } from './day-tasks'

export function MobileDayList({ date, tasks }: { date: string; tasks: readonly Task[] }): ReactElement {
  const m = useMessages()
  const { onCreate } = useCalendar()
  const label = dayLabel(date, m.dates.locale)
  const create = useCallback(() => {
    onCreate(date)
  }, [onCreate, date])
  return (
    <section aria-label={m.calendar.dayTasks(label)} className="flex flex-col gap-2 lg:hidden">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium first-letter:uppercase">{label}</h2>
        <Button variant="ghost" size="icon" onClick={create} aria-label={m.calendar.addOn(label)}>
          <Plus aria-hidden="true" />
        </Button>
      </div>
      {tasks.length === 0 ? (
        <p className="text-muted-foreground text-sm">{m.calendar.noTasksOn}</p>
      ) : (
        <div className="flex flex-col gap-1.5 [&_button]:py-2 [&_button]:text-sm">
          <ChipList tasks={tasks} wrap />
        </div>
      )}
    </section>
  )
}
