import { type ReactElement, useEffect, useState } from 'react'
import { db } from '@/db/db'
import { getDeviceId } from '@/db/device'
import { isStoragePersisted } from '@/lib/storage'
import { PageShell } from './page-shell'

function persistedLabel(persisted: boolean | null): string {
  if (persisted === null) {
    return '…'
  }
  return persisted ? 'Sí' : 'No. Instala la app para proteger tus datos.'
}

export function SettingsPage(): ReactElement {
  const [persisted, setPersisted] = useState<boolean | null>(null)
  const [deviceId, setDeviceId] = useState<string | null>(null)

  useEffect(() => {
    void isStoragePersisted().then(setPersisted)
    void getDeviceId(db).then(setDeviceId)
  }, [])

  return (
    <PageShell title="Ajustes">
      <dl className="grid grid-cols-1 gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr] sm:gap-y-3">
        <dt className="text-muted-foreground">Almacenamiento persistente</dt>
        <dd data-testid="persisted">{persistedLabel(persisted)}</dd>
        <dt className="text-muted-foreground mt-3 sm:mt-0">Dispositivo</dt>
        <dd className="font-mono text-xs break-all">{deviceId ?? '…'}</dd>
      </dl>
    </PageShell>
  )
}
