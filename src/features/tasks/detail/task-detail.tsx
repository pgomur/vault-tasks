import type { ReactElement } from 'react'
import type { Project, Task } from '@/db/types'
import { TaskCheck } from '@/features/tasks/list/task-check'
import { ParentLink, SubtasksSection } from '@/features/tasks/subtasks/task-hierarchy'
import { AttachmentsField } from './attachments/attachments-field'
import { DetailFooter } from './detail-footer'
import { DetailHeader } from './detail-header'
import { TaskProperties } from './detail-properties'
import { StatusTypeFields } from './detail-status-type'
import { NotesField, TitleField } from './detail-text-fields'

export interface TaskDetailProps {
  task: Task
  projects: Project[]
  variant: 'panel' | 'sheet'
  onClose: () => void
  onOpenTask?: (id: string) => void
}

export function TaskDetail({ task, projects, variant, onClose, onOpenTask }: TaskDetailProps): ReactElement {
  return (
    <div className="flex min-h-full flex-col gap-5">
      <DetailHeader task={task} variant={variant} onClose={onClose} />
      <ParentLink task={task} onOpenTask={onOpenTask} />
      <div className="flex items-start gap-1">
        {variant === 'sheet' ? <TaskCheck task={task} /> : null}
        <TitleField key={`title-${task.id}`} task={task} />
      </div>
      <StatusTypeFields task={task} />
      <NotesField key={`notes-${task.id}`} task={task} />
      <AttachmentsField taskId={task.id} />
      <SubtasksSection task={task} onOpenTask={onOpenTask} />
      <TaskProperties task={task} projects={projects} />
      <DetailFooter task={task} variant={variant} onClose={onClose} />
    </div>
  )
}
