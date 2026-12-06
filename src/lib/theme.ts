import { createSignal, readStored, useSignal, writeStored } from './stored-value'

type Theme = 'light' | 'dark'
type ThemePreference = Theme | 'system'

const THEME_PREFERENCES: readonly ThemePreference[] = ['light', 'dark', 'system']
const STORAGE_KEY = 'vault-tasks:theme'
const darkQuery = globalThis.matchMedia('(prefers-color-scheme: dark)')

export function isThemePreference(value: string): value is ThemePreference {
  return THEME_PREFERENCES.some((option) => option === value)
}

function readPreference(): ThemePreference {
  const value = readStored(STORAGE_KEY)
  return value === 'light' || value === 'dark' ? value : 'system'
}

const preference = createSignal(readPreference())

function resolve(value: ThemePreference): Theme {
  if (value !== 'system') {
    return value
  }
  return darkQuery.matches ? 'dark' : 'light'
}

export function applyTheme(theme: Theme = resolve(preference.get())): void {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  document.documentElement.style.colorScheme = theme
}

export function setThemePreference(value: ThemePreference): void {
  writeStored(STORAGE_KEY, value === 'system' ? null : value)
  preference.set(value)
  applyTheme()
}

darkQuery.addEventListener('change', () => {
  if (preference.get() === 'system') {
    applyTheme()
  }
})

export function useThemePreference(): ThemePreference {
  return useSignal(preference)
}
