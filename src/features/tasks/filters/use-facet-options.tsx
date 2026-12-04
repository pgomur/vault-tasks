import { Flag, FlagOff } from 'lucide-react'
import { useMemo } from 'react'
import { type Priority, type Project, TASK_STATUSES, TASK_TYPES, type TaskStatus, type TaskType } from '@/db/types'
import { ProjectDot } from '@/features/projects/project-dot'
import { NO_PROJECT, priorityLabel, priorityTextClass } from '@/features/tasks/shared/priority'
import { STATUS_DOT_CLASS } from '@/features/tasks/shared/task-meta'
import { TypeIcon } from '@/features/tasks/shared/type-icon'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import type { FacetOption } from './facet-filter'

const PRIORITY_ORDER: readonly Priority[] = [1, 2, 3, 0]

export interface FacetOptions {
  statuses: Array<FacetOption<TaskStatus>>
  priorities: Array<FacetOption<Priority>>
  types: Array<FacetOption<TaskType>>
  projects: Array<FacetOption<string>>
}

export function useFacetOptions(projects: readonly Project[]): FacetOptions {
  const m = useMessages()
  return useMemo(
    () => ({
      statuses: TASK_STATUSES.map((status) => ({
        value: status,
        label: m.status[status],
        icon: <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full', STATUS_DOT_CLASS[status])} />,
      })),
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
      projects: [
        ...projects
          .filter((project) => project.archivedAt === null)
          .map((project) => ({ value: project.id, label: project.name, icon: <ProjectDot color={project.color} /> })),
        {
          value: NO_PROJECT,
          label: m.filters.noProject,
          icon: <span aria-hidden="true" className="border-muted-foreground size-2 shrink-0 rounded-full border" />,
        },
      ],
    }),
    [m, projects],
  )
}
