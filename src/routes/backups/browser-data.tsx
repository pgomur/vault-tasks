import type { ReactElement } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useMessages } from '@/i18n/locale'
import { StorageUsageField } from './storage-usage-field'

export function BrowserData(): ReactElement {
  const m = useMessages()
  return (
    <Card className="shadow-none">
      <CardHeader>
        <CardTitle>
          <h2>{m.storage.title}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <StorageUsageField />
        <p className="text-muted-foreground text-xs">{m.storage.quotaNote}</p>
      </CardContent>
    </Card>
  )
}
