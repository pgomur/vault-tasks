import type { ReactElement } from 'react'
import { BackupPanel } from '@/features/backup/page/backup-panel'
import { EraseCard } from '@/features/backup/page/erase-card'
import { SecurityCard } from '@/features/backup/page/security-card'
import { useMessages } from '@/i18n/locale'
import { PageShell } from '@/routes/page-shell'
import { BrowserData } from './browser-data'

export function BackupsPage(): ReactElement {
  const m = useMessages()
  return (
    <PageShell title={m.pages.backupsTitle}>
      <p className="text-muted-foreground text-sm">{m.pages.backupsBody}</p>
      <BackupPanel />
      <BrowserData />
      <SecurityCard />
      <EraseCard />
    </PageShell>
  )
}
