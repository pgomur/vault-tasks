import type { ReactElement } from 'react'
import type { Project, Task } from '@/db/types'
import { TaskProperties } from '@/features/tasks/detail/detail-properties'
import { StatusTypeFields } from '@/features/tasks/detail/detail-status-type'
import { ReadOnly } from '@/features/tasks/trash/read-only'
import { useMessages } from '@/i18n/locale'
import { TaskModified } from './task-modified'

export function TaskPageAside({ task, projects }: { task: Task; projects: Project[] }): ReactElement {
  const m = useMessages()
  return (
    <aside aria-label={m.taskPage.details} className="flex flex-col gap-5 lg:border-l lg:pl-8">
      <ReadOnly when={task.trashedAt !== null}>
        <StatusTypeFields task={task} />
        <TaskProperties task={task} projects={projects} />
      </ReadOnly>
      <TaskModified task={task} />
    </aside>
  )
}
