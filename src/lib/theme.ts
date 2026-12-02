import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'
export type ThemePreference = Theme | 'system'

export const THEME_PREFERENCES: readonly ThemePreference[] = ['light', 'dark', 'system']

const STORAGE_KEY = 'vault-tasks:theme'
const listeners = new Set<() => void>()
const darkQuery = globalThis.matchMedia('(prefers-color-scheme: dark)')

function readStored(): ThemePreference {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : 'system'
  } catch {
    return 'system'
  }
}

let preference: ThemePreference = readStored()

function resolve(value: ThemePreference): Theme {
  if (value !== 'system') {
    return value
  }
  return darkQuery.matches ? 'dark' : 'light'
}

export function applyTheme(theme: Theme = resolve(preference)): void {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  document.documentElement.style.colorScheme = theme
}

function persist(value: ThemePreference): boolean {
  try {
    if (value === 'system') {
      localStorage.removeItem(STORAGE_KEY)
    } else {
      localStorage.setItem(STORAGE_KEY, value)
    }
    return true
  } catch {
    return false
  }
}

function notify(): void {
  for (const listener of listeners) {
    listener()
  }
}

export function isThemePreference(value: string): value is ThemePreference {
  return THEME_PREFERENCES.some((option) => option === value)
}

export function setThemePreference(value: ThemePreference): void {
  preference = value
  persist(value)
  applyTheme()
  notify()
}

darkQuery.addEventListener('change', () => {
  if (preference === 'system') {
    applyTheme()
    notify()
  }
})

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useThemePreference(): ThemePreference {
  return useSyncExternalStore(subscribe, () => preference)
}
