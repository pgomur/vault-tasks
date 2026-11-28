import { useSyncExternalStore } from 'react'
import { type Messages, en } from './en'
import { es } from './es'

export const LOCALES = ['es', 'en'] as const
export type Locale = (typeof LOCALES)[number]
export type LocalePreference = Locale | 'auto'

export const LOCALE_NAMES: Record<Locale, string> = { es: 'Español', en: 'English' }

const MESSAGES: Record<Locale, Messages> = { es, en }
const STORAGE_KEY = 'vault-tasks:locale'
const listeners = new Set<() => void>()

function isPreference(value: string | null): value is LocalePreference {
  return value === 'auto' || value === 'es' || value === 'en'
}

function readStored(): LocalePreference {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return isPreference(value) ? value : 'auto'
  } catch {
    return 'auto'
  }
}

export function detectLocale(languages: readonly string[]): Locale {
  for (const language of languages) {
    const base = language.toLowerCase().split('-')[0]
    if (base === 'es' || base === 'en') {
      return base
    }
  }
  return 'en'
}

function resolve(preference: LocalePreference): Locale {
  return preference === 'auto' ? detectLocale(navigator.languages) : preference
}

let preference: LocalePreference = readStored()
let current: Locale = resolve(preference)

export function applyLocale(): void {
  document.documentElement.lang = current
}

function persist(value: LocalePreference): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, value)
    return true
  } catch {
    return false
  }
}

export function setLocalePreference(value: LocalePreference): void {
  preference = value
  current = resolve(value)
  persist(value)
  applyLocale()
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

export function messagesFor(locale: Locale): Messages {
  return MESSAGES[locale]
}

export function useLocalePreference(): LocalePreference {
  return useSyncExternalStore(subscribe, () => preference)
}

export function useMessages(): Messages {
  return MESSAGES[useSyncExternalStore(subscribe, () => current)]
}
