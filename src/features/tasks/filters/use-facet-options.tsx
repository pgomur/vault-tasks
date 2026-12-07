import { Flag, FlagOff } from 'lucide-react'
import { useMemo } from 'react'
import { type Priority, type Project, TASK_TYPES, type TaskType } from '@/db/types'
import { priorityLabel, priorityTextClass } from '@/features/tasks/shared/priority'
import { TypeIcon } from '@/features/tasks/shared/type-icon'
import { useMessages } from '@/i18n/locale'
import type { FacetOption } from './facet-filter'
import { projectOptions } from './project-options'
import { statusOptions } from './status-options'
import type { StatusFacet } from './task-filter'

const PRIORITY_ORDER: readonly Priority[] = [1, 2, 3, 0]

interface FacetOptions {
  statuses: Array<FacetOption<StatusFacet>>
  priorities: Array<FacetOption<Priority>>
  types: Array<FacetOption<TaskType>>
  projects: Array<FacetOption<string>>
}

export function useFacetOptions(projects: readonly Project[], trashed: boolean): FacetOptions {
  const m = useMessages()
  return useMemo(
    () => ({
      statuses: statusOptions(m, trashed),
      priorities: PRIORITY_ORDER.map((priority) => ({
        value: priority,
        label: priorityLabel(priority, m.filters.noPriority, m.priority),
        icon:
          priority === 0 ? (
            <FlagOff aria-hidden="true" className="text-muted-foreground" />
          ) : (
            <Flag aria-hidden="true" className={priorityTextClass(priority)} />
          ),
      })),
      types: TASK_TYPES.map((type) => ({
        value: type,
        label: m.types[type],
        icon: <TypeIcon type={type} decorative />,
      })),
      projects: projectOptions(projects, m),
    }),
    [m, projects, trashed],
  )
}
