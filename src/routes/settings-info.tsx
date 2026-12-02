import { type ReactElement, useEffect, useState } from 'react'
import { Field, FieldContent, FieldSeparator, FieldTitle } from '@/components/ui/field'
import { Skeleton } from '@/components/ui/skeleton'
import { db } from '@/db/db'
import { getDeviceId } from '@/db/device'
import type { Messages } from '@/i18n/en'
import { useMessages } from '@/i18n/locale'
import { isStoragePersisted } from '@/lib/storage'

const LOADING = <Skeleton className="h-4 w-40" />

function persistedLabel(persisted: boolean, m: Messages): string {
  return persisted ? m.pages.persistedYes : m.pages.persistedNo
}

export function SettingsInfo(): ReactElement {
  const m = useMessages()
  const [persisted, setPersisted] = useState<boolean | null>(null)
  const [deviceId, setDeviceId] = useState<string | null>(null)

  useEffect(() => {
    void isStoragePersisted().then(setPersisted)
    void getDeviceId(db).then(setDeviceId)
  }, [])

  return (
    <>
      <FieldSeparator />
      <Field orientation="responsive" className="sm:items-center">
        <FieldContent>
          <FieldTitle>{m.pages.persistentStorage}</FieldTitle>
        </FieldContent>
        <div data-testid="persisted" className="text-muted-foreground text-sm sm:text-right">
          {persisted === null ? LOADING : persistedLabel(persisted, m)}
        </div>
      </Field>
      <FieldSeparator />
      <Field orientation="responsive" className="sm:items-center">
        <FieldContent>
          <FieldTitle>{m.pages.device}</FieldTitle>
        </FieldContent>
        <div className="text-muted-foreground font-mono text-xs break-all sm:text-right">{deviceId ?? LOADING}</div>
      </Field>
    </>
  )
}
