import { CalendarIcon } from 'lucide-react'
import { type ReactElement, Suspense, lazy, useCallback, useMemo } from 'react'
import type { DateRange } from 'react-day-picker'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'
import { useMessages } from '@/i18n/locale'
import { formatShortDate, parseISODate, toISODate } from '@/lib/dates'

const DateRangeCalendar = lazy(async () => {
  const module = await import('@/components/date-picker/date-range-calendar')
  return { default: module.DateRangeCalendar }
})

const CALENDAR_FALLBACK = <div className="size-[280px]" />

interface DateFilterProps {
  from: string | null
  to: string | null
  today: string
  onChange: (from: string | null, to: string | null) => void
}

function rangeLabel(from: string | null, to: string | null, locale: string): string | null {
  if (from === null) {
    return null
  }
  const start = formatShortDate(from, locale)
  return to === null || to === from ? start : `${start} – ${formatShortDate(to, locale)}`
}

function DateTrigger({ label }: { label: string | null }): ReactElement {
  const m = useMessages()
  return (
    <PopoverTrigger asChild>
      <Button variant="outline" size="sm" className="h-8 border-dashed">
        <CalendarIcon aria-hidden="true" />
        {m.filters.date}
        {label === null ? null : (
          <>
            <Separator orientation="vertical" className="mx-0.5 data-[orientation=vertical]:h-4" />
            <Badge variant="secondary" className="rounded-sm px-1 font-normal">
              {label}
            </Badge>
          </>
        )}
      </Button>
    </PopoverTrigger>
  )
}

export function DateFilter({ from, to, today, onChange }: DateFilterProps): ReactElement {
  const m = useMessages()
  const selected = useMemo<DateRange | undefined>(
    () => (from === null ? undefined : { from: parseISODate(from), to: parseISODate(to ?? from) }),
    [from, to],
  )
  const defaultMonth = useMemo(() => selected?.from ?? parseISODate(today), [selected, today])
  const onSelect = useCallback(
    (range: DateRange | undefined) => {
      const start = range?.from
      const end = range?.to
      onChange(start === undefined ? null : toISODate(start), end === undefined ? null : toISODate(end))
    },
    [onChange],
  )
  const clear = useCallback(() => {
    onChange(null, null)
  }, [onChange])
  return (
    <Popover>
      <DateTrigger label={rangeLabel(from, to, m.dates.locale)} />
      <PopoverContent className="w-auto p-0" align="start">
        <Suspense fallback={CALENDAR_FALLBACK}>
          <DateRangeCalendar
            selected={selected}
            defaultMonth={defaultMonth}
            localeTag={m.dates.locale}
            onSelect={onSelect}
          />
        </Suspense>
        {from === null ? null : (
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
