import type { ReactElement } from 'react'
import type { Project } from '@/db/types'
import { ProjectRow } from './project-row'
import type { ProjectStats } from './use-project-stats'

interface ProjectListProps {
  title: string
  hint?: string
  projects: readonly Project[]
  statsOf: (projectId: string) => ProjectStats
}

export function ProjectList({ title, hint, projects, statsOf }: ProjectListProps): ReactElement {
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <h2 className="text-muted-foreground flex items-baseline gap-1.5 px-1 text-xs font-medium">
        {title}
        <span className="tabular-nums">{projects.length}</span>
      </h2>
      {hint === undefined ? null : <p className="text-muted-foreground px-1 text-xs">{hint}</p>}
      <ul className="flex flex-col gap-2">
        {projects.map((project, index) => (
          <ProjectRow
            key={project.id}
            project={project}
            stats={statsOf(project.id)}
            previousId={projects[index - 1]?.id ?? null}
            nextId={projects[index + 1]?.id ?? null}
            afterNextId={projects[index + 2]?.id ?? null}
          />
        ))}
      </ul>
    </section>
  )
}
