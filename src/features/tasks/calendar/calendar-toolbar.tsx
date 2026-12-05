import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { useMessages } from '@/i18n/locale'
import { MonthPicker } from './month-picker'

interface CalendarToolbarProps {
  title: string
  anchor: string
  onGo?: (date: string) => void
  onPrevious: () => void
  onToday: () => void
  onNext: () => void
}

export function CalendarToolbar({
  title,
  anchor,
  onGo,
  onPrevious,
  onToday,
  onNext,
}: CalendarToolbarProps): ReactElement {
  const m = useMessages()
  return (
    <div className="flex items-center gap-2">
      <h2 aria-live="polite" className="mr-auto text-lg font-semibold tracking-tight">
        {title}
      </h2>
      <Button variant="outline" size="sm" onClick={onToday}>
        {m.calendar.today}
      </Button>
      {onGo === undefined ? null : <MonthPicker anchor={anchor} onGo={onGo} />}
      <Button variant="outline" size="icon" className="size-8" onClick={onPrevious} aria-label={m.calendar.previous}>
        <ChevronLeft aria-hidden="true" />
      </Button>
      <Button variant="outline" size="icon" className="size-8" onClick={onNext} aria-label={m.calendar.next}>
        <ChevronRight aria-hidden="true" />
      </Button>
    </div>
  )
}
