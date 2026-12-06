import { useSyncExternalStore } from 'react'
import { useIsMobile } from '@/hooks/use-mobile'

export type ViewMode = 'list' | 'board'

export function isViewMode(value: string): value is ViewMode {
  return value === 'list' || value === 'board'
}

const STORAGE_KEY = 'vault-tasks:view-mode'
const listeners = new Set<() => void>()

function readStored(): ViewMode {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'board' ? 'board' : 'list'
  } catch {
    return 'list'
  }
}

let current: ViewMode = readStored()

function persist(mode: ViewMode): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, mode)
    return true
  } catch {
    return false
  }
}

export function setViewMode(mode: ViewMode): void {
  current = mode
  persist(mode)
  for (const listener of listeners) {
    listener()
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useViewMode(): ViewMode {
  return useSyncExternalStore(subscribe, () => current)
}

export function useShownViewMode(): ViewMode {
  const mode = useViewMode()
  return useIsMobile() ? 'list' : mode
}
