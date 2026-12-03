import { Link } from '@tanstack/react-router'
import { Lock } from 'lucide-react'
import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { useLastExportAt } from '@/features/tasks/store/use-data'
import { useNow } from '@/hooks/use-now'
import { useMessages } from '@/i18n/locale'
import { formatRelative } from '@/lib/dates'
import { useCloseOnNavigate } from './use-close-on-navigate'

export function BackupCard({ taskCount }: { taskCount: number }): ReactElement {
  const m = useMessages()
  const lastExportAt = useLastExportAt()
  const now = useNow()
  const onNavigate = useCloseOnNavigate()
  const status =
    lastExportAt === null || lastExportAt === undefined ? m.backup.never : formatRelative(lastExportAt, now, m.dates)
  return (
    <Card className="gap-2.5 py-3 shadow-none">
      <CardContent className="flex items-start gap-2.5 px-3">
        <Lock className="text-muted-foreground mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <div className="flex flex-col">
          <span className="text-sm font-medium">{m.backup.title}</span>
          <span className="text-muted-foreground text-[13px]">{m.backup.summary(status, taskCount)}</span>
        </div>
      </CardContent>
      <CardFooter className="gap-1.5 px-3">
        <Button asChild size="sm" className="flex-1">
          <Link to="/backups" onClick={onNavigate}>
            {m.backup.export}
          </Link>
        </Button>
        <Button asChild size="sm" variant="outline" className="flex-1">
          <Link to="/import" onClick={onNavigate}>
            {m.backup.import}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
