import { createSignal, readStored, useSignal, writeStored } from '@/lib/stored-value'
import { type Messages, en } from './en'
import { es } from './es'

export const LOCALES = ['es', 'en'] as const
type Locale = (typeof LOCALES)[number]
type LocalePreference = Locale | 'auto'

export const LOCALE_NAMES: Record<Locale, string> = { es: 'Español', en: 'English' }

const MESSAGES: Record<Locale, Messages> = { es, en }
const STORAGE_KEY = 'vault-tasks:locale'

export function isLocalePreference(value: string | null): value is LocalePreference {
  return value === 'auto' || LOCALES.some((locale) => locale === value)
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

const stored = readStored(STORAGE_KEY)
const preference = createSignal<LocalePreference>(isLocalePreference(stored) ? stored : 'auto')
let locale = resolve(preference.get())

export function applyLocale(): void {
  document.documentElement.lang = locale
}

export function setLocalePreference(value: LocalePreference): void {
  writeStored(STORAGE_KEY, value)
  locale = resolve(value)
  preference.set(value)
  applyLocale()
}

export function useLocalePreference(): LocalePreference {
  return useSignal(preference)
}

export function useMessages(): Messages {
  useSignal(preference)
  return MESSAGES[locale]
}
