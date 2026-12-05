import type { ReactElement } from 'react'
import type { Project, Task } from '@/db/types'
import { ParentLink, SubtasksSection } from '@/features/tasks/subtasks/task-hierarchy'
import { ReadOnly } from '@/features/tasks/trash/read-only'
import { TrashBanner } from '@/features/tasks/trash/trash-banner'
import { AttachmentsField } from './attachments/attachments-field'
import { DetailFooter } from './detail-footer'
import { DetailHeader } from './detail-header'
import { DetailMainFields } from './detail-main-fields'
import { TaskProperties } from './detail-properties'

export interface TaskDetailProps {
  task: Task
  projects: Project[]
  variant: 'panel' | 'sheet'
  onClose: () => void
  onOpenTask?: (id: string) => void
}

export function TaskDetail({ task, projects, variant, onClose, onOpenTask }: TaskDetailProps): ReactElement {
  const trashed = task.trashedAt !== null
  return (
    <div className="flex min-h-full flex-col gap-5">
      <DetailHeader task={task} variant={variant} onClose={onClose} />
      <TrashBanner task={task} onPurged={onClose} />
      <ParentLink task={task} onOpenTask={onOpenTask} />
      <DetailMainFields task={task} />
      <AttachmentsField taskId={task.id} readOnly={trashed} />
      <SubtasksSection task={task} onOpenTask={onOpenTask} />
      <ReadOnly when={trashed}>
        <TaskProperties task={task} projects={projects} />
      </ReadOnly>
      <DetailFooter task={task} variant={variant} onClose={onClose} />
    </div>
  )
}
