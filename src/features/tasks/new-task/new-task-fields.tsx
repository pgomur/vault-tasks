import { type ReactElement, useCallback } from 'react'
import { type UseFormReturn, useController } from 'react-hook-form'
import { DatePicker } from '@/components/date-picker/date-picker'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import type { Project } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { validationMessage } from '@/i18n/validation'
import type { NewTaskValues } from './new-task-schema'
import { PrioritySelect, ProjectSelect, TypeSelect } from './new-task-selects'

type Form = UseFormReturn<NewTaskValues>

function TitleInput({ form }: { form: Form }): ReactElement {
  const m = useMessages()
  const error = validationMessage(m, form.formState.errors.title?.message)
  return (
    <Field data-invalid={error !== null}>
      <FieldLabel htmlFor="new-task-title">{m.detail.title}</FieldLabel>
      <Input id="new-task-title" autoComplete="off" aria-invalid={error !== null} {...form.register('title')} />
      {error === null ? null : <FieldError>{error}</FieldError>}
    </Field>
  )
}

function DueInput({ form }: { form: Form }): ReactElement {
  const m = useMessages()
  const { field } = useController({ control: form.control, name: 'dueDate' })
  const { onChange } = field
  const onDateChange = useCallback(
    (value: string | null) => {
      onChange(value ?? '')
    },
    [onChange],
  )
  return (
    <Field>
      <FieldLabel htmlFor="new-task-due">{m.detail.due}</FieldLabel>
      <DatePicker id="new-task-due" value={field.value === '' ? null : field.value} onChange={onDateChange} />
    </Field>
  )
}

export function NewTaskFields({ form, projects }: { form: Form; projects: Project[] }): ReactElement {
  return (
    <FieldGroup className="gap-4">
      <TitleInput form={form} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TypeSelect form={form} />
        <ProjectSelect form={form} projects={projects} />
        <DueInput form={form} />
        <PrioritySelect form={form} />
      </div>
    </FieldGroup>
  )
}
