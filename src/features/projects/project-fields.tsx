import { type ReactElement, useMemo } from 'react'
import { type UseFormReturn, useController } from 'react-hook-form'
import { FieldLegend, FieldSet } from '@/components/ui/field'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { COLOR_NAMES, PROJECT_COLORS, type ProjectColor } from '@/db/projects'
import { useMessages } from '@/i18n/locale'
import type { ProjectValues } from './project-form'
import { ProjectNameField } from './project-name-field'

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
  const { field: color } = useController({ control: form.control, name: 'color' })
  return (
    <>
      <ProjectNameField form={form} />
      <FieldSet>
        <FieldLegend variant="label">{m.newProject.color}</FieldLegend>
        <RadioGroup
          name={color.name}
          value={color.value}
          onValueChange={color.onChange}
          aria-label={m.newProject.color}
          className="grid grid-cols-[repeat(8,auto)] justify-between gap-y-3 px-1"
        >
          {PROJECT_COLORS.map((value) => (
            <ColorSwatch key={value} color={value} />
          ))}
        </RadioGroup>
      </FieldSet>
    </>
  )
}
