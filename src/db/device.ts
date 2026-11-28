import type { VaultDB } from './db'

const cache = new WeakMap<VaultDB, Promise<string>>()

function loadOrCreate(db: VaultDB): Promise<string> {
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

export function getDeviceId(db: VaultDB): Promise<string> {
  const cached = cache.get(db)
  if (cached !== undefined) {
    return cached
  }
  const pending = loadOrCreate(db)
  cache.set(db, pending)
  pending.catch(() => {
    cache.delete(db)
  })
  return pending
}
