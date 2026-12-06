import { type ReactElement, useId } from 'react'
import { subtaskProgress } from '@/db/subtasks'
import type { Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { AddSubtask } from './add-subtask'
import { SubtaskBar } from './subtask-bar'
import { SubtaskItem } from './subtask-item'
import type { TaskOpenProps } from './task-link-title'
import { useSubtasks } from './use-subtasks'

export function SubtasksSection({ task, onOpenTask }: { task: Task } & TaskOpenProps): ReactElement | null {
  const m = useMessages()
  const labelId = useId()
  const subtasks = useSubtasks(task.id)
  const { done, total } = subtaskProgress(subtasks)
  const trashed = task.trashedAt !== null
  if (task.parentId !== null || (trashed && total === 0)) {
    return null
  }
  return (
    <section aria-labelledby={labelId} className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <h3 id={labelId} className="text-muted-foreground text-xs font-medium">
          {m.detail.subtasks}
        </h3>
        {total === 0 ? null : (
          <span className="text-muted-foreground text-xs tabular-nums">{m.detail.subtaskProgress(done, total)}</span>
        )}
      </div>
      {total === 0 ? null : (
        <>
          <SubtaskBar subtasks={subtasks} />
          <ul className="@container flex flex-col gap-1.5">
            {subtasks.map((subtask) => (
              <SubtaskItem key={subtask.id} task={subtask} onOpenTask={onOpenTask} />
            ))}
          </ul>
        </>
      )}
      {trashed ? null : <AddSubtask parentId={task.id} />}
    </section>
  )
}
