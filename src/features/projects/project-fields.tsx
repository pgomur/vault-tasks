import { type ReactElement, useMemo } from 'react'
import type { UseFormRegisterReturn, UseFormReturn } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { COLOR_NAMES, PROJECT_COLORS, type ProjectColor } from '@/db/projects'
import { fieldLabelClass } from '@/features/tasks/form-styles'
import { useMessages } from '@/i18n/locale'
import { validationMessage } from '@/i18n/validation'
import type { ProjectValues } from './project-form'

function ColorSwatch({ color, field }: { color: ProjectColor; field: UseFormRegisterReturn<'color'> }): ReactElement {
  const m = useMessages()
  const style = useMemo(() => ({ backgroundColor: color }), [color])
  return (
    <label className="relative flex size-9 cursor-pointer items-center justify-center">
      <input type="radio" value={color} className="peer sr-only" {...field} />
      <span className="sr-only">{m.colors[COLOR_NAMES[color]]}</span>
      <span
        aria-hidden="true"
        className="peer-checked:ring-foreground peer-focus-visible:ring-ring ring-offset-background size-6 rounded-full ring-offset-2 peer-checked:ring-2 peer-focus-visible:ring-2"
        style={style}
      />
    </label>
  )
}

export function ProjectFields({ form }: { form: UseFormReturn<ProjectValues> }): ReactElement {
  const m = useMessages()
  const error = validationMessage(m, form.formState.errors.name?.message)
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="new-project-name" className={fieldLabelClass}>
          {m.newProject.name}
        </label>
        <Input id="new-project-name" autoComplete="off" aria-invalid={error !== null} {...form.register('name')} />
        {error === null ? null : <p className="text-warning text-xs">{error}</p>}
      </div>
      <fieldset className="m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0">
        <legend className={fieldLabelClass}>{m.newProject.color}</legend>
        <div className="flex flex-wrap gap-1">
          {PROJECT_COLORS.map((color) => (
            <ColorSwatch key={color} color={color} field={form.register('color')} />
          ))}
        </div>
      </fieldset>
    </>
  )
}
