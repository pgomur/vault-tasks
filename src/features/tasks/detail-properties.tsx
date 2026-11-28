import { type ChangeEvent, type ReactElement, useCallback } from 'react'
import { updateTask } from '@/db/tasks'
import type { Priority, Project, Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { formatFullDate } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { selectClass } from './form-styles'
import { PRIORITY_OPTIONS, priorityLabel } from './priority'
import { TagsField } from './detail-tags'

function ProjectField({ task, projects }: { task: Task; projects: Project[] }): ReactElement {
  const m = useMessages()
  const onChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      void updateTask(task.id, { projectId: event.target.value === '' ? null : event.target.value })
    },
    [task.id],
  )
  return (
    <select id={`project-${task.id}`} value={task.projectId ?? ''} onChange={onChange} className={selectClass}>
      <option value="">{m.detail.noProject}</option>
      {projects.map((project) => (
        <option key={project.id} value={project.id}>
          {project.name}
        </option>
      ))}
    </select>
  )
}

function DueField({ task }: { task: Task }): ReactElement {
  const onChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      void updateTask(task.id, { dueDate: event.target.value === '' ? null : event.target.value })
    },
    [task.id],
  )
  return (
    <input id={`due-${task.id}`} type="date" value={task.dueDate ?? ''} onChange={onChange} className={selectClass} />
  )
}

function PriorityOption({ task, priority }: { task: Task; priority: Priority }): ReactElement {
  const m = useMessages()
  const pressed = task.priority === priority
  const pick = useCallback(() => {
    void updateTask(task.id, { priority })
  }, [task.id, priority])
  return (
    <button
      type="button"
      onClick={pick}
      aria-pressed={pressed}
      className={cn(
        'h-11 cursor-pointer rounded-lg border text-xs font-medium lg:h-7 lg:min-w-10 lg:rounded-md lg:px-2',
        pressed ? 'border-foreground bg-foreground text-background' : 'text-muted-foreground',
      )}
    >
      {priorityLabel(priority, m.priority.none)}
    </button>
  )
}

export function TaskProperties({ task, projects }: { task: Task; projects: Project[] }): ReactElement {
  const m = useMessages()
  return (
    <div className="grid grid-cols-[92px_minmax(0,1fr)] items-center gap-y-3 text-sm">
      <label htmlFor={`project-${task.id}`} className="text-muted-foreground">
        {m.detail.project}
      </label>
      <ProjectField task={task} projects={projects} />
      <label htmlFor={`due-${task.id}`} className="text-muted-foreground">
        {m.detail.due}
      </label>
      <DueField task={task} />
      <span aria-hidden="true" className="text-muted-foreground">
        {m.detail.priority}
      </span>
      <fieldset className="m-0 grid min-w-0 grid-cols-4 gap-1.5 border-0 p-0 lg:flex lg:gap-1">
        <legend className="sr-only">{m.detail.priority}</legend>
        {PRIORITY_OPTIONS.map((priority) => (
          <PriorityOption key={priority} task={task} priority={priority} />
        ))}
      </fieldset>
      <span className="text-muted-foreground">{m.detail.tags}</span>
      <TagsField task={task} />
      <span className="text-muted-foreground">{m.detail.created}</span>
      <span className="text-muted-foreground">{formatFullDate(task.createdAt, m.dates.locale)}</span>
    </div>
  )
}
