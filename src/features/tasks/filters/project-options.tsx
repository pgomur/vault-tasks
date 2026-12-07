import type { Project } from '@/db/types'
import { ProjectDot } from '@/features/projects/project-dot'
import { NO_PROJECT } from '@/features/tasks/shared/no-project'
import type { Messages } from '@/i18n/en'
import type { FacetOption } from './facet-filter'

export function projectOptions(projects: readonly Project[], m: Messages): Array<FacetOption<string>> {
  return [
    ...projects
      .filter((project) => project.archivedAt === null)
      .map((project) => ({ value: project.id, label: project.name, icon: <ProjectDot color={project.color} /> })),
    {
      value: NO_PROJECT,
      label: m.filters.noProject,
      icon: <span aria-hidden="true" className="border-muted-foreground size-2 shrink-0 rounded-full border" />,
    },
  ]
}
