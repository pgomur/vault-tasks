import { type ReactElement, useEffect, useState } from 'react'
import { Field, FieldSeparator, FieldTitle } from '@/components/ui/field'
import { Skeleton } from '@/components/ui/skeleton'
import { db } from '@/db/db'
import { getDeviceId } from '@/db/device'
import { useMessages } from '@/i18n/locale'

const LOADING = <Skeleton className="h-4 w-40" />

export function SettingsInfo(): ReactElement {
  const m = useMessages()
  const [deviceId, setDeviceId] = useState<string | null>(null)

  useEffect(() => {
    void getDeviceId(db).then(setDeviceId)
  }, [])

  return (
    <>
      <FieldSeparator />
      <Field orientation="responsive">
        <FieldTitle>{m.pages.device}</FieldTitle>
        <div className="text-muted-foreground font-mono text-xs break-all sm:text-right">{deviceId ?? LOADING}</div>
      </Field>
    </>
  )
}
