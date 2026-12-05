import { createContext, useContext } from 'react'

export interface CalendarActions {
  today: string
  selectedId: string | null
  onSelect: (id: string) => void
  onCreate: (date: string) => void
}

export const CalendarContext = createContext<CalendarActions | null>(null)

export function useCalendar(): CalendarActions {
  const actions = useContext(CalendarContext)
  if (actions === null) {
    throw new Error('useCalendar must be used inside a calendar')
  }
  return actions
}
