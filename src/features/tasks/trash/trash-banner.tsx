import { RotateCcw, Trash2 } from 'lucide-react'
import { type ReactElement, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { restoreTask, trashExpiry } from '@/db/trash'
import type { Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { formatFullDate } from '@/lib/dates'
import { PurgeButton } from './purge-button'
import { TrashLeft } from './trash-left'

interface TrashBannerProps {
  task: Task
  onPurged: () => void
}

export function TrashBanner({ task, onPurged }: TrashBannerProps): ReactElement | null {
  const m = useMessages()
  const restore = useCallback(() => {
    void restoreTask(task.id)
  }, [task.id])
  if (task.trashedAt === null) {
    return null
  }
  const dates = `${m.trash.deletedOn(formatFullDate(task.trashedAt, m.dates.locale))} · ${m.trash.erasedOn(
    formatFullDate(trashExpiry(task.trashedAt), m.dates.locale),
  )}`
  return (
    <section aria-label={m.trash.title} className="border-warning/30 bg-warning/10 @container rounded-lg border">
      <div className="flex flex-col gap-2.5 p-3 @lg:flex-row @lg:items-center @lg:justify-between @lg:py-2">
        <p title={dates} className="flex min-w-0 items-center gap-2 text-sm">
          <Trash2 aria-hidden="true" className="text-warning size-4 shrink-0" />
          <span className="font-medium whitespace-nowrap">{m.trash.deleted}</span>
          <span aria-hidden="true" className="text-muted-foreground">
            ·
          </span>
          <TrashLeft trashedAt={task.trashedAt} icon={false} className="text-muted-foreground" />
          <span className="sr-only">{dates}</span>
        </p>
        <div className="grid grid-cols-2 gap-2 @lg:flex">
          <Button size="sm" variant="outline" onClick={restore} className="bg-background h-8 text-xs">
            <RotateCcw aria-hidden="true" />
            {m.trash.restore}
          </Button>
          <PurgeButton taskId={task.id} onPurged={onPurged} />
        </div>
      </div>
    </section>
  )
}
