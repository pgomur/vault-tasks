export async function ensurePersistentStorage(): Promise<boolean> {
  if (!('persist' in navigator.storage)) {
    return false
  }
  if (await navigator.storage.persisted()) {
    return true
  }
  return navigator.storage.persist()
}

export function isStoragePersisted(): Promise<boolean> {
  if (!('persisted' in navigator.storage)) {
    return Promise.resolve(false)
  }
  return navigator.storage.persisted()
}
