import type { ReactElement } from 'react'
import { type UseFormReturn, useWatch } from 'react-hook-form'
import { LengthCounter } from '@/components/length-counter'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { PROJECT_NAME_MAX } from '@/db/limits'
import { useMessages } from '@/i18n/locale'
import { validationMessage } from '@/i18n/validation'
import type { ProjectValues } from './project-form'

export function ProjectNameField({ form }: { form: UseFormReturn<ProjectValues> }): ReactElement {
  const m = useMessages()
  const error = validationMessage(m, form.formState.errors.name?.message)
  const name = useWatch({ control: form.control, name: 'name' })
  return (
    <Field data-invalid={error !== null}>
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor="new-project-name">{m.newProject.name}</FieldLabel>
        <LengthCounter length={name.length} max={PROJECT_NAME_MAX} />
      </div>
      <Input
        id="new-project-name"
        autoComplete="off"
        maxLength={PROJECT_NAME_MAX}
        aria-invalid={error !== null}
        {...form.register('name')}
      />
      {error === null ? null : <FieldError>{error}</FieldError>}
    </Field>
  )
}
