import { useSyncExternalStore } from 'react'

export const CALENDAR_MODES = ['month', 'week'] as const
export type CalendarMode = (typeof CALENDAR_MODES)[number]

const STORAGE_KEY = 'vault-tasks:calendar-mode'
const listeners = new Set<() => void>()

export function parseCalendarMode(value: string | null): CalendarMode {
  return CALENDAR_MODES.find((mode) => mode === value) ?? 'month'
}

function readStored(): CalendarMode {
  try {
    return parseCalendarMode(localStorage.getItem(STORAGE_KEY))
  } catch {
    return 'month'
  }
}

let current: CalendarMode = readStored()

function persist(mode: CalendarMode): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, mode)
    return true
  } catch {
    return false
  }
}

export function setCalendarMode(mode: CalendarMode): void {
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

export function useCalendarMode(): CalendarMode {
  return useSyncExternalStore(subscribe, () => current)
}
