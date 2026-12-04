import { type ReactElement, useCallback, useMemo } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import type { Project } from '@/db/types'
import { ProjectDot } from '@/features/projects/project-dot'
import { MAX_ROWS, NO_PROJECT_ID } from '@/features/tasks/home/activity'
import { updateHomeSettings } from '@/features/tasks/home/home-settings-store'
import { useMessages } from '@/i18n/locale'

interface PickerOption {
  id: string
  name: string
  color: string | null
}

function toggleProject(id: string, checked: boolean, available: ReadonlySet<string>): void {
  updateHomeSettings((settings) => {
    const kept = settings.projectIds.filter((value) => value !== id && available.has(value))
    return { ...settings, projectIds: checked ? [...kept, id].slice(0, MAX_ROWS) : kept }
  })
}

interface ProjectOptionProps {
  option: PickerOption
  checked: boolean
  disabled: boolean
  available: ReadonlySet<string>
}

function ProjectOption({ option, checked, disabled, available }: ProjectOptionProps): ReactElement {
  const id = `home-project-${option.id}`
  const onCheckedChange = useCallback(
    (value: boolean | 'indeterminate') => {
      toggleProject(option.id, value === true, available)
    },
    [option.id, available],
  )
  return (
    <Field orientation="horizontal" data-disabled={disabled}>
      <Checkbox id={id} checked={checked} disabled={disabled} onCheckedChange={onCheckedChange} />
      <FieldLabel htmlFor={id} className="min-w-0 font-normal">
        {option.color === null ? (
          <span aria-hidden="true" className="border-muted-foreground size-2 shrink-0 rounded-full border" />
        ) : (
          <ProjectDot color={option.color} />
        )}
        <span className="truncate">{option.name}</span>
      </FieldLabel>
    </Field>
  )
}

export function ProjectPicker({
  projects,
  selected,
}: {
  projects: readonly Project[]
  selected: readonly string[]
}): ReactElement {
  const m = useMessages()
  const options = useMemo<PickerOption[]>(
    () => [
      ...projects
        .filter((project) => project.archivedAt === null)
        .map((project) => ({ id: project.id, name: project.name, color: project.color })),
      { id: NO_PROJECT_ID, name: m.home.noProject, color: null },
    ],
    [projects, m],
  )
  const available = useMemo(() => new Set(options.map((option) => option.id)), [options])
  const full = selected.filter((id) => available.has(id)).length >= MAX_ROWS
  return (
    <FieldSet>
      <FieldLegend variant="label">{m.customize.projects}</FieldLegend>
      <FieldDescription>{m.customize.projectsHint}</FieldDescription>
      <FieldGroup className="gap-2.5">
        {options.map((option) => {
          const checked = selected.includes(option.id)
          return (
            <ProjectOption
              key={option.id}
              option={option}
              checked={checked}
              disabled={full && !checked}
              available={available}
            />
          )
        })}
      </FieldGroup>
    </FieldSet>
  )
}
