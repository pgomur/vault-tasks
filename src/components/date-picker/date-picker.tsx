import { CalendarIcon } from 'lucide-react'
import { type ReactElement, Suspense, lazy, useCallback, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useMessages } from '@/i18n/locale'
import { formatDueLong, toISODate, todayISO } from '@/lib/dates'
import { cn } from '@/lib/utils'

interface DatePickerProps {
  id: string
  value: string | null
  onChange: (value: string | null) => void
  className?: string
}

const DatePickerCalendar = lazy(async () => {
  const module = await import('./date-picker-calendar')
  return { default: module.DatePickerCalendar }
})

const CALENDAR_FALLBACK = <div className="size-[280px]" />

function parseISODate(value: string): Date {
  return new Date(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10)))
}

export function DatePicker({ id, value, onChange, className }: DatePickerProps): ReactElement {
  const m = useMessages()
  const [open, setOpen] = useState(false)
  const selected = useMemo(() => (value === null ? undefined : parseISODate(value)), [value])
  const onSelect = useCallback(
    (date: Date | undefined) => {
      onChange(date === undefined ? null : toISODate(date))
      setOpen(false)
    },
    [onChange],
  )
  const clear = useCallback(() => {
    onChange(null)
    setOpen(false)
  }, [onChange])
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          data-empty={value === null}
          className={cn('data-[empty=true]:text-muted-foreground w-full justify-start font-normal', className)}
        >
          <CalendarIcon aria-hidden="true" />
          {value === null ? m.detail.pickDate : formatDueLong(value, todayISO(), m.dates)}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Suspense fallback={CALENDAR_FALLBACK}>
          <DatePickerCalendar selected={selected} localeTag={m.dates.locale} onSelect={onSelect} />
        </Suspense>
        {value === null ? null : (
          <div className="border-t p-2">
            <Button variant="ghost" size="sm" onClick={clear} className="w-full">
              {m.detail.clearDate}
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
