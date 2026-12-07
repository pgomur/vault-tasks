import { useIsDesktop } from '@/hooks/use-media-query'
import { createSignal, readStored, useSignal, writeStored } from '@/lib/stored-value'

type ViewMode = 'list' | 'board'

const STORAGE_KEY = 'vault-tasks:view-mode'
const mode = createSignal<ViewMode>(readStored(STORAGE_KEY) === 'board' ? 'board' : 'list')

export function isViewMode(value: string): value is ViewMode {
  return value === 'list' || value === 'board'
}

export function setViewMode(next: ViewMode): void {
  writeStored(STORAGE_KEY, next)
  mode.set(next)
}

export function useViewMode(): ViewMode {
  return useSignal(mode)
}

export function useShownViewMode(): ViewMode {
  const chosen = useViewMode()
  return useIsDesktop() ? chosen : 'list'
}
