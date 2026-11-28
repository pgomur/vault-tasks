import type { ReactElement } from 'react'
import { useMessages } from '@/i18n/locale'
import { PageShell } from './page-shell'

export function ImportPage(): ReactElement {
  const m = useMessages()
  return (
    <PageShell title={m.pages.importTitle}>
      <p className="text-muted-foreground text-sm">{m.pages.importBody}</p>
    </PageShell>
  )
}
