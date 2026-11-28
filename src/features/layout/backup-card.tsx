import { Link } from '@tanstack/react-router'
import { Lock } from 'lucide-react'
import type { ReactElement } from 'react'
import { useLastExportAt } from '@/features/tasks/use-data'
import { useNow } from '@/hooks/use-now'
import { useMessages } from '@/i18n/locale'
import { formatRelative } from '@/lib/dates'

const buttonBase = 'flex h-[30px] flex-1 items-center justify-center rounded-[7px] text-[13px] font-medium'

export function BackupCard({
  taskCount,
  onNavigate,
}: {
  taskCount: number
  onNavigate?: (() => void) | undefined
}): ReactElement {
  const m = useMessages()
  const lastExportAt = useLastExportAt()
  const now = useNow()
  const status =
    lastExportAt === null || lastExportAt === undefined ? m.backup.never : formatRelative(lastExportAt, now, m.dates)
  return (
    <div className="bg-background flex flex-col gap-2.5 rounded-[10px] border p-3">
      <div className="flex items-start gap-2.5">
        <Lock className="text-muted-foreground mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <div className="flex flex-col">
          <span className="text-[13px] font-medium">{m.backup.title}</span>
          <span className="text-muted-foreground text-xs">{m.backup.summary(status, taskCount)}</span>
        </div>
      </div>
      <div className="flex gap-1.5">
        <Link to="/backups" onClick={onNavigate} className={`${buttonBase} bg-primary text-primary-foreground`}>
          {m.backup.export}
        </Link>
        <Link to="/import" onClick={onNavigate} className={`${buttonBase} border`}>
          {m.backup.import}
        </Link>
      </div>
    </div>
  )
}
