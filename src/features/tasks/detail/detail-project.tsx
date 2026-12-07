import { type ReactElement, useCallback } from 'react'
import { Select, SelectTrigger, SelectValue } from '@/components/ui/select'
import { updateTask } from '@/db/tasks'
import type { Project, Task } from '@/db/types'
import { NO_PROJECT } from '@/features/tasks/shared/no-project'
import { ProjectOptions } from '@/features/tasks/shared/project-options'

export function ProjectField({ task, projects }: { task: Task; projects: Project[] }): ReactElement {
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
      <ProjectOptions projects={projects} currentId={task.projectId} />
    </Select>
  )
}
