import type { ReactElement } from 'react'
import type { Project, Task } from '@/db/types'
import { DetailFooter } from './detail-footer'
import { DetailHeader } from './detail-header'
import { TaskProperties } from './detail-properties'
import { NotesField, TitleField } from './detail-text-fields'
import { StatusTypeFields } from './detail-status-type'
import { TaskCheck } from '@/features/tasks/list/task-check'

export interface TaskDetailProps {
  task: Task
  projects: Project[]
  variant: 'panel' | 'sheet'
  onClose: () => void
}

export function TaskDetail({ task, projects, variant, onClose }: TaskDetailProps): ReactElement {
  return (
    <div className="flex min-h-full flex-col gap-5">
      <DetailHeader task={task} variant={variant} onClose={onClose} />
      <div className="flex items-start gap-1">
        {variant === 'sheet' ? <TaskCheck task={task} /> : null}
        <TitleField key={`title-${task.id}`} task={task} />
      </div>
      <StatusTypeFields task={task} />
      <NotesField key={`notes-${task.id}`} task={task} />
      <TaskProperties task={task} projects={projects} />
      <DetailFooter task={task} variant={variant} onClose={onClose} />
    </div>
  )
}
