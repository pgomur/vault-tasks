import { Link } from '@tanstack/react-router'
import type { ReactElement } from 'react'
import { useMessages } from '@/i18n/locale'
import { PageShell } from './page-shell'

export function BackupsPage(): ReactElement {
  const m = useMessages()
  return (
    <PageShell title={m.pages.backupsTitle}>
      <p className="text-muted-foreground text-sm">{m.pages.backupsBody}</p>
      <Link to="/import" className="text-sm underline underline-offset-4">
        {m.pages.goToImport}
      </Link>
    </PageShell>
  )
}
