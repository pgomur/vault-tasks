import { type ReactElement, useCallback } from 'react'
import { type UseFormReturn, useController } from 'react-hook-form'
import { Field, FieldLabel } from '@/components/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Project } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import type { NewTaskValues } from './new-task-schema'
import { NO_PROJECT } from '@/features/tasks/shared/no-project'
import { TypeOptions } from '@/features/tasks/shared/type-options'
import { ProjectOptions } from '@/features/tasks/shared/project-options'

type Form = UseFormReturn<NewTaskValues>

export function TypeSelect({ form }: { form: Form }): ReactElement {
  const m = useMessages()
  const { field } = useController({ control: form.control, name: 'type' })
  return (
    <Field>
      <FieldLabel htmlFor="new-task-type">{m.detail.type}</FieldLabel>
      <Select name={field.name} value={field.value} onValueChange={field.onChange}>
        <SelectTrigger id="new-task-type" className="w-full" onBlur={field.onBlur}>
          <SelectValue />
        </SelectTrigger>
        <TypeOptions />
      </Select>
    </Field>
  )
}

export function ProjectSelect({ form, projects }: { form: Form; projects: Project[] }): ReactElement {
  const m = useMessages()
  const { field } = useController({ control: form.control, name: 'projectId' })
  const { onChange } = field
  const onValueChange = useCallback(
    (value: string) => {
      onChange(value === NO_PROJECT ? '' : value)
    },
    [onChange],
  )
  return (
    <Field>
      <FieldLabel htmlFor="new-task-project">{m.detail.project}</FieldLabel>
      <Select name={field.name} value={field.value === '' ? NO_PROJECT : field.value} onValueChange={onValueChange}>
        <SelectTrigger id="new-task-project" className="w-full" onBlur={field.onBlur}>
          <SelectValue />
        </SelectTrigger>
        <ProjectOptions projects={projects} currentId={field.value === '' ? null : field.value} />
      </Select>
    </Field>
  )
}

export function PrioritySelect({ form }: { form: Form }): ReactElement {
  const m = useMessages()
  const { field } = useController({ control: form.control, name: 'priority' })
  return (
    <Field>
      <FieldLabel htmlFor="new-task-priority">{m.detail.priority}</FieldLabel>
      <Select name={field.name} value={field.value} onValueChange={field.onChange}>
        <SelectTrigger id="new-task-priority" className="w-full" onBlur={field.onBlur}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="0">{m.priority.noPriority}</SelectItem>
          <SelectItem value="3">{m.priority.low}</SelectItem>
          <SelectItem value="2">{m.priority.medium}</SelectItem>
          <SelectItem value="1">{m.priority.high}</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  )
}
