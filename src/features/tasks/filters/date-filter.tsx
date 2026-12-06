import { type ReactElement, useCallback, useMemo } from 'react'
import type { DateRange } from 'react-day-picker'
import { ClearDateFooter } from '@/components/date-picker/clear-date-footer'
import { LazyDateRangeCalendar } from '@/components/date-picker/lazy-calendars'
import { Popover, PopoverContent } from '@/components/ui/popover'
import { useMessages } from '@/i18n/locale'
import { formatShortDate, parseISODate, toISODate } from '@/lib/dates'
import { DateTrigger } from './date-filter-trigger'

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
        <LazyDateRangeCalendar
          selected={selected}
          defaultMonth={defaultMonth}
          localeTag={m.dates.locale}
          onSelect={onSelect}
        />
        {from === null ? null : <ClearDateFooter onClear={clear}>{m.detail.clearDate}</ClearDateFooter>}
      </PopoverContent>
    </Popover>
  )
}
