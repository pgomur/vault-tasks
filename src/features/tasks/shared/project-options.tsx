import type { ReactElement } from 'react'
import { SelectContent, SelectItem } from '@/components/ui/select'
import type { Project } from '@/db/types'
import { ProjectDot } from '@/features/projects/project-dot'
import { useMessages } from '@/i18n/locale'
import { NO_PROJECT } from './no-project'

export function ProjectOptions({
  projects,
  currentId,
}: {
  projects: readonly Project[]
  currentId: string | null
}): ReactElement {
  const m = useMessages()
  return (
    <SelectContent>
      <SelectItem value={NO_PROJECT}>{m.detail.noProject}</SelectItem>
      {projects
        .filter((project) => project.archivedAt === null || project.id === currentId)
        .map((project) => (
          <SelectItem key={project.id} value={project.id}>
            <ProjectDot color={project.color} />
            {project.name}
          </SelectItem>
        ))}
    </SelectContent>
  )
}
