import type { ReactElement } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Field, FieldContent, FieldGroup, FieldLabel } from '@/components/ui/field'
import { useMessages } from '@/i18n/locale'
import { LanguageSelect } from './language-select'
import { PageShell } from './page-shell'
import { SettingsInfo } from './settings-info'

export function SettingsPage(): ReactElement {
  const m = useMessages()
  return (
    <PageShell title={m.pages.settingsTitle}>
      <Card>
        <CardContent>
          <FieldGroup>
            <Field orientation="responsive" className="sm:items-center">
              <FieldContent>
                <FieldLabel htmlFor="language">{m.pages.language}</FieldLabel>
              </FieldContent>
              <LanguageSelect id="language" />
            </Field>
            <SettingsInfo />
          </FieldGroup>
        </CardContent>
      </Card>
    </PageShell>
  )
}
