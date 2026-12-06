import { createSignal, readStored, useSignal, writeStored } from '@/lib/stored-value'
import { DEFAULT_HOME_SETTINGS, type HomeSettings, parseHomeSettings } from './home-settings'

const STORAGE_KEY = 'vault-tasks:home-settings'

function parseStored(raw: string | null): HomeSettings {
  try {
    return raw === null ? DEFAULT_HOME_SETTINGS : parseHomeSettings(JSON.parse(raw))
  } catch {
    return DEFAULT_HOME_SETTINGS
  }
}

const settings = createSignal(parseStored(readStored(STORAGE_KEY)))

function commit(next: unknown): void {
  const parsed = parseHomeSettings(next)
  writeStored(STORAGE_KEY, JSON.stringify(parsed))
  settings.set(parsed)
}

export type FlagGroup = 'charts' | 'sections' | 'columns' | 'filters'

export function updateHomeSettings(update: (current: HomeSettings) => HomeSettings): void {
  commit(update(settings.get()))
}

export function setHomeFlag(group: FlagGroup, key: string, value: boolean): void {
  const current = settings.get()
  commit({ ...current, [group]: { ...current[group], [key]: value } })
}

export function resetHomeSettings(): void {
  commit(DEFAULT_HOME_SETTINGS)
}

globalThis.addEventListener('storage', (event: StorageEvent) => {
  if (event.key === STORAGE_KEY) {
    settings.set(parseStored(event.newValue))
  }
})

export function useHomeSettings(): HomeSettings {
  return useSignal(settings)
}
