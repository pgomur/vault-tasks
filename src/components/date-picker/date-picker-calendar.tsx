import type { ReactElement } from 'react'
import { enUS, es } from 'react-day-picker/locale'
import { Calendar } from '@/components/ui/calendar'

interface DatePickerCalendarProps {
  selected: Date | undefined
  localeTag: string
  onSelect: (date: Date | undefined) => void
}

export function DatePickerCalendar({ selected, localeTag, onSelect }: DatePickerCalendarProps): ReactElement {
  return (
    <Calendar
      mode="single"
      selected={selected}
      defaultMonth={selected}
      onSelect={onSelect}
      locale={localeTag.startsWith('es') ? es : enUS}
    />
  )
}
