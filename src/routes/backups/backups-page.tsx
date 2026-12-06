import { Download, Upload } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useMessages } from '@/i18n/locale'
import { BrowserData } from './browser-data'
import { PageShell } from '@/routes/page-shell'

interface BackupActionProps {
  icon: ReactNode
  title: string
  body: string
}

function BackupAction({ icon, title, body }: BackupActionProps): ReactElement {
  const m = useMessages()
  return (
    <Card className="py-4 shadow-none">
      <CardContent className="flex flex-col gap-3 px-4 sm:flex-row sm:items-center">
        <span className="bg-muted text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-full">
          {icon}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center gap-2 font-medium">
            {title}
            <Badge variant="secondary">{m.pages.soon}</Badge>
          </span>
          <span className="text-muted-foreground text-sm">{body}</span>
        </span>
        <Button variant="outline" disabled className="sm:w-28">
          {title}
        </Button>
      </CardContent>
    </Card>
  )
}

const EXPORT_ICON = <Download aria-hidden="true" className="size-5" />
const IMPORT_ICON = <Upload aria-hidden="true" className="size-5" />

export function BackupsPage(): ReactElement {
  const m = useMessages()
  return (
    <PageShell title={m.pages.backupsTitle}>
      <p className="text-muted-foreground text-sm">{m.pages.backupsBody}</p>
      <section aria-label={m.pages.backupsTitle} className="flex flex-col gap-3">
        <BackupAction icon={EXPORT_ICON} title={m.pages.exportTitle} body={m.pages.exportBody} />
        <BackupAction icon={IMPORT_ICON} title={m.pages.importTitle} body={m.pages.importBody} />
      </section>
      <BrowserData />
    </PageShell>
  )
}
