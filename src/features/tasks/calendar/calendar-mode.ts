import { createSignal, readStored, useSignal, writeStored } from '@/lib/stored-value'

export const CALENDAR_MODES = ['month', 'week'] as const
type CalendarMode = (typeof CALENDAR_MODES)[number]

const STORAGE_KEY = 'vault-tasks:calendar-mode'

export function parseCalendarMode(value: string | null): CalendarMode {
  return CALENDAR_MODES.find((mode) => mode === value) ?? 'month'
}

const mode = createSignal(parseCalendarMode(readStored(STORAGE_KEY)))

export function setCalendarMode(next: CalendarMode): void {
  writeStored(STORAGE_KEY, next)
  mode.set(next)
}

export function useCalendarMode(): CalendarMode {
  return useSignal(mode)
}
