import { type ReactElement, useCallback, useMemo } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import type { Project } from '@/db/types'
import { ProjectDot } from '@/features/projects/project-dot'
import { MAX_ROWS, type ProjectLoad, projectLoads } from '@/features/tasks/home/activity'
import { updateHomeSettings } from '@/features/tasks/home/home-settings-store'
import { useTaskSnapshot } from '@/features/tasks/store/task-store'
import { useMessages } from '@/i18n/locale'

function toggleProject(id: string, checked: boolean, available: ReadonlySet<string>): void {
  updateHomeSettings((settings) => {
    const kept = settings.projectIds.filter((value) => value !== id && available.has(value))
    return { ...settings, projectIds: checked ? [...kept, id].slice(0, MAX_ROWS) : kept }
  })
}

interface ProjectOptionProps {
  option: ProjectLoad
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
        <span className="text-muted-foreground ml-auto pl-2 text-xs tabular-nums">{option.count}</span>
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
  const aggregates = useTaskSnapshot()?.aggregates
  const options = useMemo(
    () =>
      aggregates === undefined
        ? []
        : projectLoads(aggregates.byProject, aggregates.pending, projects, m.home.noProject).filter(
            (load) => load.count > 0 || selected.includes(load.id),
          ),
    [aggregates, projects, selected, m],
  )
  const available = useMemo(() => new Set(options.map((option) => option.id)), [options])
  const full = selected.filter((id) => available.has(id)).length >= MAX_ROWS
  return (
    <FieldSet>
      <FieldLegend variant="label">{m.customize.projects}</FieldLegend>
      <FieldDescription>{m.customize.projectsHint}</FieldDescription>
      <FieldGroup className="gap-2.5">
        {options.length === 0 ? <p className="text-muted-foreground text-sm">{m.customize.noBusyProjects}</p> : null}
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
