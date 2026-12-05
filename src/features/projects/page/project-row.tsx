import { Link } from '@tanstack/react-router'
import { type ReactElement, useMemo } from 'react'
import type { Project } from '@/db/types'
import { ProjectDot } from '@/features/projects/project-dot'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { DragHandle } from './drag-handle'
import { ProjectRowControls } from './project-row-controls'
import type { ProjectStats } from './use-project-stats'
import { useRowDrag } from './use-row-drag'

interface ProjectRowProps {
  project: Project
  stats: ProjectStats
  previousId: string | null
  nextId: string | null
  afterNextId: string | null
}

export function ProjectRow({ project, stats, previousId, nextId, afterNextId }: ProjectRowProps): ReactElement {
  const m = useMessages()
  const { row, over, onDragStart } = useRowDrag(project, nextId)
  const params = useMemo(() => ({ projectId: project.id }), [project.id])
  return (
    <li ref={row} className="bg-card relative flex items-center gap-3 rounded-lg border py-2.5 pr-1.5 pl-2">
      {over === null ? null : (
        <span
          aria-hidden="true"
          className={cn(
            'bg-brand absolute inset-x-1 h-0.5 rounded-full',
            over === 'before' ? '-top-1.5' : '-bottom-1.5',
          )}
        />
      )}
      {project.archivedAt === null ? (
        <DragHandle name={project.name} onDragStart={onDragStart} />
      ) : (
        <span aria-hidden="true" className="hidden w-5 lg:block" />
      )}
      <ProjectDot color={project.color} className="size-2.5" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
        <Link to="/project/$projectId" params={params} className="min-w-0 truncate font-medium hover:underline">
          {project.name}
        </Link>
        <span className="text-muted-foreground shrink-0 text-xs tabular-nums sm:ml-auto">
          {m.projects.counts(stats.pending, stats.done)}
        </span>
      </span>
      <ProjectRowControls
        project={project}
        total={stats.total}
        previousId={previousId}
        nextId={nextId}
        afterNextId={afterNextId}
      />
    </li>
  )
}
