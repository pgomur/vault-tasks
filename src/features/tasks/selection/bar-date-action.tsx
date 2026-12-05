import { CalendarDays, X } from 'lucide-react'
import { type ReactElement, useCallback } from 'react'
import { DatePickerCalendar } from '@/components/date-picker/date-picker-calendar'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useMessages } from '@/i18n/locale'
import { toISODate } from '@/lib/dates'
import { BarButton } from './bar-button'
import { useBarMenu } from './bar-menu-state'
import type { Bulk } from './use-bulk'

const DATE_ICON = <CalendarDays aria-hidden="true" />

export function DateAction({ bulk }: { bulk: Bulk }): ReactElement {
  const m = useMessages()
  const [open, setOpen] = useBarMenu('date')
  const { setDueDate } = bulk
  const pick = useCallback(
    (date: Date | undefined) => {
      setDueDate(date === undefined ? null : toISODate(date))
      setOpen(false)
    },
    [setDueDate, setOpen],
  )
  const clearDate = useCallback(() => {
    setDueDate(null)
    setOpen(false)
  }, [setDueDate, setOpen])
  return (
    <Popover open={open} onOpenChange={setOpen} modal={false}>
      <PopoverTrigger asChild>
        <BarButton icon={DATE_ICON} label={m.selection.date} />
      </PopoverTrigger>
      <PopoverContent side="top" className="w-auto p-0">
        <DatePickerCalendar selected={undefined} localeTag={m.dates.locale} onSelect={pick} />
        <div className="border-t p-2">
          <Button variant="ghost" size="sm" className="w-full" onClick={clearDate}>
            <X aria-hidden="true" />
            {m.selection.clearDate}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
