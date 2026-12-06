import { Link } from '@tanstack/react-router'
import { Lock } from 'lucide-react'
import type { ReactElement } from 'react'
import { useLastExportAt } from '@/features/tasks/store/use-data'
import { useNow } from '@/hooks/use-now'
import { useMessages } from '@/i18n/locale'
import { formatRelative } from '@/lib/dates'
import { useCloseOnNavigate } from './use-close-on-navigate'

export function BackupCard(): ReactElement {
  const m = useMessages()
  const lastExportAt = useLastExportAt()
  const now = useNow()
  const onNavigate = useCloseOnNavigate()
  const status =
    lastExportAt === null || lastExportAt === undefined ? m.backup.never : formatRelative(lastExportAt, now, m.dates)
  return (
    <Link
      to="/backups"
      onClick={onNavigate}
      className="bg-card hover:bg-accent group-data-[collapsible=icon]:hidden focus-visible:ring-ring/50 flex items-start gap-2.5 rounded-xl border px-3 py-3 outline-none focus-visible:ring-[3px]"
    >
      <Lock className="text-muted-foreground mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span className="flex flex-col">
        <span className="text-sm font-medium">{m.backup.title}</span>
        <span className="text-muted-foreground text-[13px]">{status}</span>
      </span>
    </Link>
  )
}
