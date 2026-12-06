import { CalendarIcon } from 'lucide-react'
import type { ReactElement } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'
import { useMessages } from '@/i18n/locale'

export function DateTrigger({ label }: { label: string | null }): ReactElement {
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
