import { type ReactElement, useCallback } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useMessages } from '@/i18n/locale'
import { CALENDAR_MODES, parseCalendarMode, setCalendarMode, useCalendarMode } from '../calendar-mode'

export function CalendarModeToggle(): ReactElement {
  const m = useMessages()
  const mode = useCalendarMode()
  const onValueChange = useCallback((value: string) => {
    if (value !== '') {
      setCalendarMode(parseCalendarMode(value))
    }
  }, [])
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      value={mode}
      onValueChange={onValueChange}
      aria-label={m.calendar.modes}
      className="w-full lg:w-auto"
    >
      {CALENDAR_MODES.map((option) => (
        <ToggleGroupItem key={option} value={option} className="flex-1 px-3 lg:flex-none">
          {m.calendar[option]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
