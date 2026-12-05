import { Plus } from 'lucide-react'
import { type ReactElement, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { useCalendar } from './calendar-context'
import { dayLabel } from './calendar-dates'

export function DayAddButton({ date, className }: { date: string; className?: string }): ReactElement {
  const m = useMessages()
  const { onCreate } = useCalendar()
  const create = useCallback(() => {
    onCreate(date)
  }, [onCreate, date])
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={create}
      aria-label={m.calendar.addOn(dayLabel(date, m.dates.locale))}
      className={cn('size-6', className)}
    >
      <Plus aria-hidden="true" />
    </Button>
  )
}

export function DayNumber({ date, className }: { date: string; className?: string }): ReactElement {
  const { today } = useCalendar()
  return (
    <span
      className={cn(
        'flex size-6 items-center justify-center rounded-full text-xs font-medium tabular-nums lg:size-7 lg:text-sm',
        date === today && 'bg-brand text-background font-semibold',
        className,
      )}
    >
      {Number(date.slice(8, 10))}
    </span>
  )
}
