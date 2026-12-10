import type { ReactElement } from 'react'
import type { Task } from '@/db/types'
import { ReadOnly } from '@/features/tasks/trash/read-only'
import { StatusTypeFields } from './detail-status-type'
import { TitleField } from './detail-text-fields'
import { NotesField } from './notes/notes-field'

export function DetailMainFields({ task }: { task: Task }): ReactElement {
  return (
    <ReadOnly when={task.trashedAt !== null}>
      <TitleField key={`title-${task.id}`} task={task} />
      <StatusTypeFields task={task} />
      <NotesField key={`notes-${task.id}`} task={task} />
    </ReadOnly>
  )
}
