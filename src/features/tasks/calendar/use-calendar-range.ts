import { useCallback, useMemo, useState } from 'react'
import { addDays } from '@/lib/dates'
import { addMonths, monthGrid, monthTitle, weekDays, weekTitle } from './calendar-dates'

export interface CalendarRange {
  anchor: string
  days: string[]
  title: string
  picked: string
  pick: (date: string) => void
  previous: () => void
  next: () => void
  goToday: () => void
  goTo: (date: string) => void
}

export function useCalendarRange(mode: 'month' | 'week', today: string, locale: string): CalendarRange {
  const [anchor, setAnchor] = useState(today)
  const [picked, setPicked] = useState(today)
  const days = useMemo(() => (mode === 'month' ? monthGrid(anchor) : weekDays(anchor)), [mode, anchor])
  const title = mode === 'month' ? monthTitle(anchor, locale) : weekTitle(anchor, locale)
  const shift = useCallback(
    (step: 1 | -1) => {
      setAnchor((current) => (mode === 'month' ? addMonths(current, step) : addDays(current, step * 7)))
    },
    [mode],
  )
  const previous = useCallback(() => {
    shift(-1)
  }, [shift])
  const next = useCallback(() => {
    shift(1)
  }, [shift])
  const goToday = useCallback(() => {
    setAnchor(today)
    setPicked(today)
  }, [today])
  const goTo = useCallback((date: string) => {
    setAnchor(date)
    setPicked(date)
  }, [])
  return { anchor, days, title, picked, pick: setPicked, previous, next, goToday, goTo }
}
