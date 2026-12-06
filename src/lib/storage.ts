export async function ensurePersistentStorage(): Promise<boolean> {
  if (!('persist' in navigator.storage)) {
    return false
  }
  if (await navigator.storage.persisted()) {
    return true
  }
  return navigator.storage.persist()
}
