import type { VaultDB } from './db'

export function getDeviceId(db: VaultDB): Promise<string> {
  return db.transaction('rw', db.meta, async () => {
    const existing = await db.meta.get('deviceId')
    if (typeof existing?.value === 'string') {
      return existing.value
    }
    const id = crypto.randomUUID()
    await db.meta.put({ key: 'deviceId', value: id })
    return id
  })
}
