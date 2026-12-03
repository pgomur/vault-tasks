import type { ReactElement } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Field, FieldGroup, FieldLabel, FieldSeparator, FieldTitle } from '@/components/ui/field'
import { useMessages } from '@/i18n/locale'
import { LanguageSelect } from './language-select'
import { PageShell } from '@/routes/page-shell'
import { SettingsInfo } from './settings-info'
import { ThemeSelect } from './theme-select'

export function SettingsPage(): ReactElement {
  const m = useMessages()
  return (
    <PageShell title={m.pages.settingsTitle}>
      <Card>
        <CardContent>
          <FieldGroup>
            <Field orientation="responsive">
              <FieldTitle id="theme-label">{m.pages.theme}</FieldTitle>
              <ThemeSelect labelledBy="theme-label" />
            </Field>
            <FieldSeparator />
            <Field orientation="responsive">
              <FieldLabel htmlFor="language">{m.pages.language}</FieldLabel>
              <LanguageSelect id="language" />
            </Field>
            <SettingsInfo />
          </FieldGroup>
        </CardContent>
      </Card>
    </PageShell>
  )
}
