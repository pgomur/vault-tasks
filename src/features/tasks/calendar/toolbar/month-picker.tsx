import { CalendarSearch, ChevronLeft, ChevronRight } from 'lucide-react'
import { type ReactElement, useCallback, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useMessages } from '@/i18n/locale'
import { useCalendar } from '../calendar-context'
import { monthNames, monthStart } from '../calendar-dates'
import { MonthButton } from './month-button'

interface MonthPickerProps {
  anchor: string
  onGo: (date: string) => void
}

function YearHeader({ year, onShift }: { year: number; onShift: (step: number) => void }): ReactElement {
  const m = useMessages()
  const previous = useCallback(() => {
    onShift(-1)
  }, [onShift])
  const next = useCallback(() => {
    onShift(1)
  }, [onShift])
  return (
    <div className="flex items-center justify-between">
      <Button variant="ghost" size="icon" className="size-8" onClick={previous} aria-label={m.calendar.previousYear}>
        <ChevronLeft aria-hidden="true" />
      </Button>
      <span aria-live="polite" className="text-sm font-semibold tabular-nums">
        {year}
      </span>
      <Button variant="ghost" size="icon" className="size-8" onClick={next} aria-label={m.calendar.nextYear}>
        <ChevronRight aria-hidden="true" />
      </Button>
    </div>
  )
}

function MonthGrid({ anchor, onGo }: MonthPickerProps): ReactElement {
  const m = useMessages()
  const { today } = useCalendar()
  const [year, setYear] = useState(Number(anchor.slice(0, 4)))
  const shift = useCallback((step: number) => {
    setYear((current) => current + step)
  }, [])
  const short = monthNames(m.dates.locale, 'short')
  const long = monthNames(m.dates.locale, 'long')
  return (
    <div className="flex flex-col gap-2">
      <YearHeader year={year} onShift={shift} />
      <div className="grid grid-cols-3 gap-1">
        {short.map((name, index) => {
          const date = monthStart(year, index)
          return (
            <MonthButton
              key={date}
              date={date}
              label={`${long[index] ?? name} ${year}`}
              name={name}
              current={date.slice(0, 7) === anchor.slice(0, 7)}
              thisMonth={date.slice(0, 7) === today.slice(0, 7)}
              onGo={onGo}
            />
          )
        })}
      </div>
    </div>
  )
}

export function MonthPicker({ anchor, onGo }: MonthPickerProps): ReactElement {
  const m = useMessages()
  const [open, setOpen] = useState(false)
  const go = useCallback(
    (date: string) => {
      onGo(date)
      setOpen(false)
    },
    [onGo],
  )
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" className="size-8" aria-label={m.calendar.jumpTo}>
          <CalendarSearch aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-2">
        <MonthGrid anchor={anchor} onGo={go} />
      </PopoverContent>
    </Popover>
  )
}
