import { type ReactElement, useCallback } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { updateTask } from '@/db/tasks'
import type { Project, Task } from '@/db/types'
import { ProjectDot } from '@/features/projects/project-dot'
import { useMessages } from '@/i18n/locale'
import { NO_PROJECT } from '@/features/tasks/shared/priority'

export function ProjectField({ task, projects }: { task: Task; projects: Project[] }): ReactElement {
  const m = useMessages()
  const onValueChange = useCallback(
    (value: string) => {
      void updateTask(task.id, { projectId: value === NO_PROJECT ? null : value })
    },
    [task.id],
  )
  return (
    <Select value={task.projectId ?? NO_PROJECT} onValueChange={onValueChange} disabled={task.parentId !== null}>
      <SelectTrigger id={`project-${task.id}`} className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NO_PROJECT}>{m.detail.noProject}</SelectItem>
        {projects
          .filter((project) => project.archivedAt === null || project.id === task.projectId)
          .map((project) => (
            <SelectItem key={project.id} value={project.id}>
              <ProjectDot color={project.color} />
              {project.name}
            </SelectItem>
          ))}
      </SelectContent>
    </Select>
  )
}
