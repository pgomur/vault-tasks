import { db, type VaultDB } from '@/db/db'

const PREFIX = 'vault-tasks:'
export const ERASED_KEY = `${PREFIX}erased`

function storedKeys(storage: Storage): string[] {
  return Array.from({ length: storage.length }, (_, index) => storage.key(index) ?? '').filter((key) =>
    key.startsWith(PREFIX),
  )
}

function clearSettings(storage: Storage | null): void {
  if (storage === null) {
    return
  }
  for (const key of storedKeys(storage)) {
    storage.removeItem(key)
  }
  storage.setItem(ERASED_KEY, String(Date.now()))
  storage.removeItem(ERASED_KEY)
}

function localStore(): Storage | null {
  try {
    return globalThis.localStorage
  } catch {
    return null
  }
}

export async function eraseEverything(database: VaultDB = db, storage: Storage | null = localStore()): Promise<void> {
  await database.delete()
  clearSettings(storage)
}

export function reloadWhenErasedElsewhere(): void {
  globalThis.addEventListener('storage', (event: StorageEvent) => {
    if (event.key === ERASED_KEY) {
      globalThis.location.reload()
    }
  })
}
