import { type ReactElement, useCallback } from 'react'
import { DatePicker } from '@/components/date-picker/date-picker'
import { Label } from '@/components/ui/label'
import { updateTask } from '@/db/tasks'
import type { Project, Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { formatFullDate } from '@/lib/dates'
import { TagsField } from './detail-tags'
import { PriorityField } from './detail-priority'
import { ProjectField } from './detail-project'

function DueField({ task }: { task: Task }): ReactElement {
  const onChange = useCallback(
    (dueDate: string | null) => {
      void updateTask(task.id, { dueDate })
    },
    [task.id],
  )
  return <DatePicker id={`due-${task.id}`} value={task.dueDate} onChange={onChange} />
}

export function TaskProperties({ task, projects }: { task: Task; projects: Project[] }): ReactElement {
  const m = useMessages()
  return (
    <div className="grid grid-cols-[92px_minmax(0,1fr)] items-center gap-y-3 text-sm">
      <Label htmlFor={`project-${task.id}`} className="text-muted-foreground font-normal">
        {m.detail.project}
      </Label>
      <ProjectField task={task} projects={projects} />
      {task.parentId === null ? null : (
        <p className="text-muted-foreground col-start-2 -mt-1.5 text-xs">{m.detail.inheritsProject}</p>
      )}
      <Label htmlFor={`due-${task.id}`} className="text-muted-foreground font-normal">
        {m.detail.due}
      </Label>
      <DueField task={task} />
      <span aria-hidden="true" className="text-muted-foreground">
        {m.detail.priority}
      </span>
      <PriorityField task={task} />
      <span className="text-muted-foreground">{m.detail.tags}</span>
      <TagsField task={task} />
      <span className="text-muted-foreground">{m.detail.created}</span>
      <span className="text-muted-foreground">{formatFullDate(task.createdAt, m.dates.locale)}</span>
    </div>
  )
}
