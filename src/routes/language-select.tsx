import { type ChangeEvent, type ReactElement, useCallback } from 'react'
import { selectClass } from '@/features/tasks/form-styles'
import {
  LOCALES,
  LOCALE_NAMES,
  type LocalePreference,
  setLocalePreference,
  useLocalePreference,
  useMessages,
} from '@/i18n/locale'

function isPreference(value: string): value is LocalePreference {
  return value === 'auto' || LOCALES.some((locale) => locale === value)
}

export function LanguageSelect(): ReactElement {
  const m = useMessages()
  const preference = useLocalePreference()
  const onChange = useCallback((event: ChangeEvent<HTMLSelectElement>) => {
    if (isPreference(event.target.value)) {
      setLocalePreference(event.target.value)
    }
  }, [])
  return (
    <select id="language" value={preference} onChange={onChange} className={`${selectClass} max-w-72`}>
      <option value="auto">{m.pages.languageAuto}</option>
      {LOCALES.map((locale) => (
        <option key={locale} value={locale} lang={locale}>
          {LOCALE_NAMES[locale]}
        </option>
      ))}
    </select>
  )
}
