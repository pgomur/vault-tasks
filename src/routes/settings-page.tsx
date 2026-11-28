import { type ReactElement, useEffect, useState } from 'react'
import { db } from '@/db/db'
import { getDeviceId } from '@/db/device'
import type { Messages } from '@/i18n/en'
import { useMessages } from '@/i18n/locale'
import { isStoragePersisted } from '@/lib/storage'
import { LanguageSelect } from './language-select'
import { PageShell } from './page-shell'

function persistedLabel(persisted: boolean | null, m: Messages): string {
  if (persisted === null) {
    return m.common.loading
  }
  return persisted ? m.pages.persistedYes : m.pages.persistedNo
}

export function SettingsPage(): ReactElement {
  const m = useMessages()
  const [persisted, setPersisted] = useState<boolean | null>(null)
  const [deviceId, setDeviceId] = useState<string | null>(null)

  useEffect(() => {
    void isStoragePersisted().then(setPersisted)
    void getDeviceId(db).then(setDeviceId)
  }, [])

  return (
    <PageShell title={m.pages.settingsTitle}>
      <dl className="grid grid-cols-1 items-center gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr] sm:gap-y-3">
        <dt className="text-muted-foreground">
          <label htmlFor="language">{m.pages.language}</label>
        </dt>
        <dd>
          <LanguageSelect />
        </dd>
        <dt className="text-muted-foreground mt-3 sm:mt-0">{m.pages.persistentStorage}</dt>
        <dd data-testid="persisted">{persistedLabel(persisted, m)}</dd>
        <dt className="text-muted-foreground mt-3 sm:mt-0">{m.pages.device}</dt>
        <dd className="font-mono text-xs break-all">{deviceId ?? m.common.loading}</dd>
      </dl>
    </PageShell>
  )
}
