import type { ReactElement } from 'react'
import type { UseFormReturn } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { TASK_TYPES, type Project } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { validationMessage } from '@/i18n/validation'
import { fieldLabelClass, selectClass } from './form-styles'
import type { NewTaskValues } from './new-task-schema'

type Form = UseFormReturn<NewTaskValues>

function TitleInput({ form }: { form: Form }): ReactElement {
  const m = useMessages()
  const error = validationMessage(m, form.formState.errors.title?.message)
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="new-task-title" className={fieldLabelClass}>
        {m.detail.title}
      </label>
      <Input id="new-task-title" autoComplete="off" aria-invalid={error !== null} {...form.register('title')} />
      {error === null ? null : <p className="text-warning text-xs">{error}</p>}
    </div>
  )
}

function TypeSelect({ form }: { form: Form }): ReactElement {
  const m = useMessages()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="new-task-type" className={fieldLabelClass}>
        {m.detail.type}
      </label>
      <select id="new-task-type" className={selectClass} {...form.register('type')}>
        {TASK_TYPES.map((type) => (
          <option key={type} value={type}>
            {m.types[type]}
          </option>
        ))}
      </select>
    </div>
  )
}

function ProjectSelect({ form, projects }: { form: Form; projects: Project[] }): ReactElement {
  const m = useMessages()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="new-task-project" className={fieldLabelClass}>
        {m.detail.project}
      </label>
      <select id="new-task-project" className={selectClass} {...form.register('projectId')}>
        <option value="">{m.detail.noProject}</option>
        {projects.map((project) => (
          <option key={project.id} value={project.id}>
            {project.name}
          </option>
        ))}
      </select>
    </div>
  )
}

function DueAndPriority({ form }: { form: Form }): ReactElement {
  const m = useMessages()
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="new-task-due" className={fieldLabelClass}>
          {m.detail.due}
        </label>
        <input id="new-task-due" type="date" className={selectClass} {...form.register('dueDate')} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="new-task-priority" className={fieldLabelClass}>
          {m.detail.priority}
        </label>
        <select id="new-task-priority" className={selectClass} {...form.register('priority')}>
          <option value="0">{m.priority.noPriority}</option>
          <option value="3">P3</option>
          <option value="2">P2</option>
          <option value="1">P1</option>
        </select>
      </div>
    </>
  )
}

export function NewTaskFields({ form, projects }: { form: Form; projects: Project[] }): ReactElement {
  return (
    <div className="flex flex-col gap-4">
      <TitleInput form={form} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TypeSelect form={form} />
        <ProjectSelect form={form} projects={projects} />
        <DueAndPriority form={form} />
      </div>
    </div>
  )
}
