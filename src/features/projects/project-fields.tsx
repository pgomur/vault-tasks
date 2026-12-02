import { type ReactElement, useMemo } from 'react'
import { type UseFormReturn, useController } from 'react-hook-form'
import { Field, FieldError, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { COLOR_NAMES, PROJECT_COLORS, type ProjectColor } from '@/db/projects'
import { useMessages } from '@/i18n/locale'
import { validationMessage } from '@/i18n/validation'
import type { ProjectValues } from './project-form'

function ColorSwatch({ color }: { color: ProjectColor }): ReactElement {
  const m = useMessages()
  const style = useMemo(() => ({ backgroundColor: color }), [color])
  return (
    <RadioGroupItem
      value={color}
      aria-label={m.colors[COLOR_NAMES[color]]}
      style={style}
      className="ring-offset-background data-[state=checked]:ring-foreground size-7 cursor-pointer border-0 shadow-none ring-offset-2 data-[state=checked]:ring-2 [&_svg]:fill-white [&_svg]:text-white"
    />
  )
}

export function ProjectFields({ form }: { form: UseFormReturn<ProjectValues> }): ReactElement {
  const m = useMessages()
  const error = validationMessage(m, form.formState.errors.name?.message)
  const { field: color } = useController({ control: form.control, name: 'color' })
  return (
    <>
      <Field data-invalid={error !== null}>
        <FieldLabel htmlFor="new-project-name">{m.newProject.name}</FieldLabel>
        <Input id="new-project-name" autoComplete="off" aria-invalid={error !== null} {...form.register('name')} />
        {error === null ? null : <FieldError>{error}</FieldError>}
      </Field>
      <FieldSet>
        <FieldLegend variant="label">{m.newProject.color}</FieldLegend>
        <RadioGroup
          name={color.name}
          value={color.value}
          onValueChange={color.onChange}
          aria-label={m.newProject.color}
          className="flex flex-wrap gap-3 px-1"
        >
          {PROJECT_COLORS.map((value) => (
            <ColorSwatch key={value} color={value} />
          ))}
        </RadioGroup>
      </FieldSet>
    </>
  )
}
