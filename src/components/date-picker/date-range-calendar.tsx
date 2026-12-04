import type { ReactElement } from 'react'
import type { DateRange } from 'react-day-picker'
import { enUS, es } from 'react-day-picker/locale'
import { Calendar } from '@/components/ui/calendar'

interface DateRangeCalendarProps {
  selected: DateRange | undefined
  defaultMonth: Date
  localeTag: string
  onSelect: (range: DateRange | undefined) => void
}

export function DateRangeCalendar({
  selected,
  defaultMonth,
  localeTag,
  onSelect,
}: DateRangeCalendarProps): ReactElement {
  return (
    <Calendar
      mode="range"
      selected={selected}
      defaultMonth={defaultMonth}
      onSelect={onSelect}
      locale={localeTag.startsWith('es') ? es : enUS}
    />
  )
}
