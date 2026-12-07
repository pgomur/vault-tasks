import type { ReactElement } from 'react'
import { useMessages } from '@/i18n/locale'
import { parseISODate } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { useCalendar } from '../calendar-context'
import { DayAddButton, DayNumber } from '../day-actions'

export function RowHeader({ date, short }: { date: string; short: boolean }): ReactElement {
  const m = useMessages()
  const { today } = useCalendar()
  const day = parseISODate(date)
  const weekday = new Intl.DateTimeFormat(m.dates.locale, { weekday: 'long' }).format(day)
  const month = new Intl.DateTimeFormat(m.dates.locale, { month: 'short' }).format(day).replace(/\.$/u, '')
  return (
    <header className="flex items-center justify-between gap-2 lg:w-48 lg:shrink-0 lg:self-center">
      <span className="flex items-center gap-3">
        <DayNumber
          date={date}
          className={cn('size-10 text-xl font-semibold', short ? 'lg:size-10 lg:text-xl' : 'lg:size-12 lg:text-2xl')}
        />
        <span className="flex flex-col leading-tight">
          <span
            className={cn('text-sm font-semibold capitalize lg:text-base', date < today && 'text-muted-foreground')}
          >
            {weekday}
          </span>
          <span className="text-muted-foreground text-xs capitalize lg:text-sm">{month}</span>
        </span>
      </span>
      <DayAddButton date={date} className="text-muted-foreground hover:text-foreground size-7" />
    </header>
  )
}
