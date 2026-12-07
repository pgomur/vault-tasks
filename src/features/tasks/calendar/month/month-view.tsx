import { type ReactElement, useRef } from 'react'
import type { Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { DAYS_PER_WEEK, sameMonth, weekdayNames } from '../calendar-dates'
import { DayCell } from './day-cell'
import { useRowLimit } from './use-row-limit'

interface MonthViewProps {
  anchor: string
  days: readonly string[]
  byDay: ReadonlyMap<string, Task[]>
  picked: string
  onPick: (date: string) => void
}

const NONE: Task[] = []

const ROWS: Readonly<Record<number, string>> = {
  4: 'grid-rows-[repeat(4,minmax(3.5rem,1fr))] lg:grid-rows-[repeat(4,minmax(5.5rem,1fr))]',
  5: 'grid-rows-[repeat(5,minmax(3.5rem,1fr))] lg:grid-rows-[repeat(5,minmax(5.5rem,1fr))]',
  6: 'grid-rows-[repeat(6,minmax(3.5rem,1fr))] lg:grid-rows-[repeat(6,minmax(5.5rem,1fr))]',
}

export function MonthView({ anchor, days, byDay, picked, onPick }: MonthViewProps): ReactElement {
  const m = useMessages()
  const weeks = days.length / DAYS_PER_WEEK
  const grid = useRef<HTMLDivElement>(null)
  const limit = useRowLimit(grid, weeks)
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto rounded-xl border">
      <div className="bg-background sticky top-0 z-10 grid grid-cols-7 border-b">
        {weekdayNames(m.dates.locale, 'short').map((name) => (
          <span
            key={name}
            className="text-foreground/80 border-l px-2 first:border-l-0 py-2 text-xs font-semibold capitalize lg:text-sm"
          >
            {name}
          </span>
        ))}
      </div>
      <div ref={grid} className={cn('grid flex-1 grid-cols-7', ROWS[weeks])}>
        {days.map((date) => (
          <DayCell
            key={date}
            date={date}
            tasks={byDay.get(date) ?? NONE}
            muted={!sameMonth(date, anchor)}
            picked={date === picked}
            limit={limit}
            onPick={onPick}
          />
        ))}
      </div>
    </div>
  )
}
