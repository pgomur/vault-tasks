import { Link } from '@tanstack/react-router'
import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { useMessages } from '@/i18n/locale'
import { PageShell } from './page-shell'

export function BackupsPage(): ReactElement {
  const m = useMessages()
  return (
    <PageShell title={m.pages.backupsTitle}>
      <p className="text-muted-foreground text-sm">{m.pages.backupsBody}</p>
      <Button asChild variant="outline" className="self-start">
        <Link to="/import">{m.pages.goToImport}</Link>
      </Button>
    </PageShell>
  )
}
