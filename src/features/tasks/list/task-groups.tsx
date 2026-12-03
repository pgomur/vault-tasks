import { type ReactElement, useCallback, useMemo } from 'react'
import { VirtualWindowList } from '@/components/virtual-list/virtual-window-list'
import type { Project, Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { COMPACT_COLUMNS, TaskRow, WIDE_COLUMNS } from './task-row'
import type { TaskGroup } from '@/features/tasks/views/views'

interface TaskGroupsProps {
  groups: TaskGroup[]
  projects: Project[]
  today: string
  selectedId: string | null
  compact: boolean
  onSelect: (id: string) => void
}

function ColumnHeader({ compact }: { compact: boolean }): ReactElement {
  const m = useMessages()
  return (
    <div
      aria-hidden="true"
      className={cn(
        'text-muted-foreground hidden gap-x-3 border-b px-2 pb-1.5 text-[11px] font-medium tracking-wide lg:grid',
        compact ? COMPACT_COLUMNS : WIDE_COLUMNS,
      )}
    >
      <span />
      <span>{m.list.key}</span>
      <span>{m.list.summary}</span>
      <span>{m.list.status}</span>
      {compact ? null : <span>{m.list.project}</span>}
      {compact ? null : <span>{m.list.due}</span>}
      <span />
    </div>
  )
}

interface GroupProps extends Omit<TaskGroupsProps, 'groups' | 'projects'> {
  group: TaskGroup
  projectsById: ReadonlyMap<string, Project>
}

function GroupSection({ group, projectsById, today, selectedId, compact, onSelect }: GroupProps): ReactElement {
  const renderItem = useCallback(
    (task: Task) => (
      <TaskRow
        task={task}
        project={task.projectId === null ? undefined : projectsById.get(task.projectId)}
        today={today}
        selected={task.id === selectedId}
        compact={compact}
        onSelect={onSelect}
      />
    ),
    [projectsById, today, selectedId, compact, onSelect],
  )
  return (
    <section aria-label={group.label} className="flex flex-col">
      <h2
        className={cn(
          'mb-1 flex gap-1.5 px-1 text-xs font-medium lg:px-2',
          group.tone === 'danger' ? 'text-warning' : 'text-muted-foreground',
        )}
      >
        {group.label}
        <span className="text-muted-foreground">{group.tasks.length}</span>
      </h2>
      <VirtualWindowList items={group.tasks} estimateSize={compact ? 44 : 46} renderItem={renderItem} />
    </section>
  )
}

export function TaskGroups({ groups, projects, today, selectedId, compact, onSelect }: TaskGroupsProps): ReactElement {
  const projectsById = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects])
  return (
    <div className="flex flex-col gap-5">
      <ColumnHeader compact={compact} />
      {groups.map((group) => (
        <GroupSection
          key={group.id}
          group={group}
          projectsById={projectsById}
          today={today}
          selectedId={selectedId}
          compact={compact}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}
