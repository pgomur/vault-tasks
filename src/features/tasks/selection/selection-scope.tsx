import { type ReactElement, type ReactNode, useMemo } from 'react'
import type { Project } from '@/db/types'
import type { TaskGroup } from '@/features/tasks/views/views'
import { SelectionBar } from './selection-bar'
import { SelectionContext } from './selection-context'
import { useSelectionState } from './use-selection-state'

export { SelectModeButton } from './select-mode-button'

interface SelectionScopeProps {
  groups: readonly TaskGroup[]
  enabled: boolean
  projects: readonly Project[]
  children: ReactNode
}

export function SelectionScope({ groups, enabled, projects, children }: SelectionScopeProps): ReactElement {
  const tasks = useMemo(() => groups.flatMap((group) => group.tasks), [groups])
  const order = useMemo(() => (enabled ? tasks.map((task) => task.id) : []), [enabled, tasks])
  const trashed = useMemo(
    () => new Set(tasks.filter((task) => task.trashedAt !== null).map((task) => task.id)),
    [tasks],
  )
  const selection = useSelectionState(order, trashed, enabled)
  const chosen = useMemo(() => tasks.filter((task) => selection.selected.has(task.id)), [tasks, selection.selected])
  return (
    <SelectionContext.Provider value={selection}>
      {children}
      {enabled ? <SelectionBar tasks={chosen} projects={projects} /> : null}
    </SelectionContext.Provider>
  )
}
