import type { ReactElement } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup } from '@/components/ui/field'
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
        <CardDescription>{m.storage.hint}</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <StorageUsageField />
          <p className="text-muted-foreground text-xs">{m.storage.quotaNote}</p>
        </FieldGroup>
      </CardContent>
    </Card>
  )
}
