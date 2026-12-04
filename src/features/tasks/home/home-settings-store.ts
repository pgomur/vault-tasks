import { useSyncExternalStore } from 'react'
import { DEFAULT_HOME_SETTINGS, type HomeSettings, parseHomeSettings } from './home-settings'

const STORAGE_KEY = 'vault-tasks:home-settings'
const listeners = new Set<() => void>()

function parseStored(raw: string | null): HomeSettings {
  try {
    return raw === null ? DEFAULT_HOME_SETTINGS : parseHomeSettings(JSON.parse(raw))
  } catch {
    return DEFAULT_HOME_SETTINGS
  }
}

function readStored(): HomeSettings {
  try {
    return parseStored(localStorage.getItem(STORAGE_KEY))
  } catch {
    return DEFAULT_HOME_SETTINGS
  }
}

let current: HomeSettings = readStored()

function notify(): void {
  for (const listener of listeners) {
    listener()
  }
}

function persist(settings: HomeSettings): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    return true
  } catch {
    return false
  }
}

function commit(next: unknown): void {
  current = parseHomeSettings(next)
  persist(current)
  notify()
}

export type FlagGroup = 'charts' | 'sections' | 'columns' | 'filters'

export function updateHomeSettings(update: (settings: HomeSettings) => HomeSettings): void {
  commit(update(current))
}

export function setHomeFlag(group: FlagGroup, key: string, value: boolean): void {
  commit({ ...current, [group]: { ...current[group], [key]: value } })
}

export function resetHomeSettings(): void {
  commit(DEFAULT_HOME_SETTINGS)
}

function onStorage(event: StorageEvent): void {
  if (event.key === STORAGE_KEY) {
    current = parseStored(event.newValue)
    notify()
  }
}

function subscribe(listener: () => void): () => void {
  if (listeners.size === 0) {
    window.addEventListener('storage', onStorage)
  }
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      window.removeEventListener('storage', onStorage)
    }
  }
}

export function useHomeSettings(): HomeSettings {
  return useSyncExternalStore(subscribe, () => current)
}
