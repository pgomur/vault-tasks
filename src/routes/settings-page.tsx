import { type ReactElement, useEffect, useState } from 'react'
import { db } from '@/db/db'
import { getDeviceId } from '@/db/device'
import { isStoragePersisted } from '@/lib/storage'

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
    <section className="space-y-6">
      <h1 className="text-xl font-semibold">Ajustes</h1>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
        <dt className="text-muted-foreground">Almacenamiento persistente</dt>
        <dd data-testid="persisted">{persistedLabel(persisted)}</dd>
        <dt className="text-muted-foreground">Dispositivo</dt>
        <dd className="font-mono text-xs">{deviceId ?? '…'}</dd>
      </dl>
    </section>
  )
}
