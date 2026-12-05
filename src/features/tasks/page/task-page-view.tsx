import type { ReactElement } from 'react'
import type { Project, Task } from '@/db/types'
import { TaskProperties } from '@/features/tasks/detail/detail-properties'
import { StatusTypeFields } from '@/features/tasks/detail/detail-status-type'
import { NotesField, TitleField } from '@/features/tasks/detail/detail-text-fields'
import { useMessages } from '@/i18n/locale'
import { TaskPageHeader } from './task-page-header'
import { AttachmentsField } from '@/features/tasks/detail/attachments/attachments-field'
import { ParentLink, SubtasksSection } from '@/features/tasks/subtasks/task-hierarchy'
import { TaskModified } from './task-modified'

interface TaskPageViewProps {
  task: Task
  projects: Project[]
  onBack: () => void
}

export function TaskPageView({ task, projects, onBack }: TaskPageViewProps): ReactElement {
  const m = useMessages()
  return (
    <article className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 pt-3 pb-24 lg:px-10 lg:py-8">
      <TaskPageHeader task={task} onBack={onBack} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex flex-col gap-3">
            <ParentLink task={task} />
            <TitleField key={`title-${task.id}`} task={task} large />
          </div>
          <NotesField key={`notes-${task.id}`} task={task} tall />
          <AttachmentsField taskId={task.id} />
          <SubtasksSection task={task} />
        </div>
        <aside aria-label={m.taskPage.details} className="flex flex-col gap-5 lg:border-l lg:pl-8">
          <StatusTypeFields task={task} />
          <TaskProperties task={task} projects={projects} />
          <TaskModified task={task} />
        </aside>
      </div>
    </article>
  )
}
