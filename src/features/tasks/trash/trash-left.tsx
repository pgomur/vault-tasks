import { Hourglass } from 'lucide-react'
import type { ReactElement } from 'react'
import { trashDaysLeft } from '@/db/trash'
import { useNow } from '@/hooks/use-now'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'

const SOON_DAYS = 3

interface TrashLeftProps {
  trashedAt: number
  short?: boolean
  icon?: boolean
  className?: string
}

export function TrashLeft({ trashedAt, short = false, icon = true, className }: TrashLeftProps): ReactElement {
  const m = useMessages()
  const days = trashDaysLeft(trashedAt, useNow(60_000))
  const full = m.trash.left(days)
  return (
    <span
      title={full}
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap',
        days <= SOON_DAYS && 'text-warning font-medium',
        className,
      )}
    >
      {icon ? <Hourglass aria-hidden="true" className="size-3 shrink-0" /> : null}
      {short ? (
        <>
          <span aria-hidden="true">{m.trash.leftShort(days)}</span>
          <span className="sr-only">{full}</span>
        </>
      ) : (
        full
      )}
    </span>
  )
}
