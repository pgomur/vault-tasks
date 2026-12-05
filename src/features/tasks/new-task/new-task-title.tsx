import type { ReactElement } from 'react'
import { type UseFormReturn, useWatch } from 'react-hook-form'
import { LengthCounter } from '@/components/length-counter'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { TASK_TITLE_MAX } from '@/db/limits'
import { useMessages } from '@/i18n/locale'
import { validationMessage } from '@/i18n/validation'
import type { NewTaskValues } from './new-task-schema'

export function TitleInput({ form }: { form: UseFormReturn<NewTaskValues> }): ReactElement {
  const m = useMessages()
  const error = validationMessage(m, form.formState.errors.title?.message)
  const title = useWatch({ control: form.control, name: 'title' })
  return (
    <Field data-invalid={error !== null}>
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor="new-task-title">{m.detail.title}</FieldLabel>
        <LengthCounter length={title.length} max={TASK_TITLE_MAX} />
      </div>
      <Input
        id="new-task-title"
        autoComplete="off"
        maxLength={TASK_TITLE_MAX}
        aria-invalid={error !== null}
        {...form.register('title')}
      />
      {error === null ? null : <FieldError>{error}</FieldError>}
    </Field>
  )
}
