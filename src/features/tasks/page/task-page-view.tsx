import type { ReactElement } from 'react'
import type { Project, Task } from '@/db/types'
import { AttachmentsField } from '@/features/tasks/detail/attachments/attachments-field'
import { TitleField } from '@/features/tasks/detail/detail-text-fields'
import { NotesField } from '@/features/tasks/detail/notes/notes-field'
import { ParentLink, SubtasksSection } from '@/features/tasks/subtasks/task-hierarchy'
import { ReadOnly } from '@/features/tasks/trash/read-only'
import { TrashBanner } from '@/features/tasks/trash/trash-banner'
import { TaskPageAside } from './task-page-aside'
import { TaskPageHeader } from './task-page-header'

interface TaskPageViewProps {
  task: Task
  projects: Project[]
  onBack: () => void
}

export function TaskPageView({ task, projects, onBack }: TaskPageViewProps): ReactElement {
  const trashed = task.trashedAt !== null
  return (
    <article className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 pt-3 pb-24 lg:px-10 lg:py-8">
      <TaskPageHeader task={task} onBack={onBack} />
      <TrashBanner task={task} onPurged={onBack} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex flex-col gap-3">
            <ParentLink task={task} />
            <ReadOnly when={trashed}>
              <TitleField key={`title-${task.id}`} task={task} large />
            </ReadOnly>
          </div>
          <ReadOnly when={trashed}>
            <NotesField key={`notes-${task.id}`} task={task} tall />
          </ReadOnly>
          <AttachmentsField taskId={task.id} readOnly={trashed} />
          <SubtasksSection task={task} />
        </div>
        <TaskPageAside task={task} projects={projects} />
      </div>
    </article>
  )
}
