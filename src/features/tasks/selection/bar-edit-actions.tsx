import { CircleDot, Flag, Folder } from 'lucide-react'
import type { ReactElement } from 'react'
import { DropdownMenuLabel } from '@/components/ui/dropdown-menu'
import { TASK_STATUSES, type Project } from '@/db/types'
import { ProjectDot } from '@/features/projects/project-dot'
import { PRIORITY_OPTIONS, priorityLabel } from '@/features/tasks/shared/priority'
import { useMessages } from '@/i18n/locale'
import { BarMenu } from './bar-menu'
import type { Bulk } from './use-bulk'
import { ValueItem } from './value-item'

const STATUS_ICON = <CircleDot aria-hidden="true" />
const PRIORITY_ICON = <Flag aria-hidden="true" />
const PROJECT_ICON = <Folder aria-hidden="true" />

export function StatusAction({ bulk }: { bulk: Bulk }): ReactElement {
  const m = useMessages()
  return (
    <BarMenu id="status" icon={STATUS_ICON} label={m.selection.status}>
      {TASK_STATUSES.map((status) => (
        <ValueItem key={status} value={status} onPick={bulk.setStatus}>
          {m.status[status]}
        </ValueItem>
      ))}
    </BarMenu>
  )
}

export function PriorityAction({ bulk }: { bulk: Bulk }): ReactElement {
  const m = useMessages()
  return (
    <BarMenu id="priority" icon={PRIORITY_ICON} label={m.selection.priority}>
      {PRIORITY_OPTIONS.toReversed().map((priority) => (
        <ValueItem key={priority} value={priority} onPick={bulk.setPriority}>
          {priorityLabel(priority, m.priority.noPriority, m.priority)}
        </ValueItem>
      ))}
    </BarMenu>
  )
}

export function ProjectAction({ bulk, projects }: { bulk: Bulk; projects: readonly Project[] }): ReactElement {
  const m = useMessages()
  return (
    <BarMenu id="project" icon={PROJECT_ICON} label={m.selection.project} className="max-w-64">
      {bulk.hasSubtasks ? (
        <DropdownMenuLabel className="text-muted-foreground text-xs font-normal">
          {m.selection.subtaskProject}
        </DropdownMenuLabel>
      ) : null}
      <ValueItem value={null} onPick={bulk.setProject}>
        {m.detail.noProject}
      </ValueItem>
      {projects
        .filter((project) => project.archivedAt === null)
        .map((project) => (
          <ValueItem key={project.id} value={project.id} onPick={bulk.setProject}>
            <ProjectDot color={project.color} />
            <span className="truncate">{project.name}</span>
          </ValueItem>
        ))}
    </BarMenu>
  )
}
