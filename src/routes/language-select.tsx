import { type ReactElement, useCallback } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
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

export function LanguageSelect({ id }: { id: string }): ReactElement {
  const m = useMessages()
  const preference = useLocalePreference()
  const onValueChange = useCallback((value: string) => {
    if (isPreference(value)) {
      setLocalePreference(value)
    }
  }, [])
  return (
    <Select value={preference} onValueChange={onValueChange}>
      <SelectTrigger id={id} className="w-full sm:w-72">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="auto">{m.pages.languageAuto}</SelectItem>
        {LOCALES.map((locale) => (
          <SelectItem key={locale} value={locale} lang={locale}>
            {LOCALE_NAMES[locale]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
