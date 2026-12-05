import { Plus } from 'lucide-react'
import { type ChangeEvent, type KeyboardEvent, type ReactElement, useCallback, useId, useState } from 'react'
import { Input } from '@/components/ui/input'
import { MAX_SUBTASK_LENGTH, addSubtask, subtaskProgress } from '@/db/subtasks'
import type { Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { SubtaskBar } from './subtask-bar'
import { SubtaskItem } from './subtask-item'
import type { TaskOpenProps } from './task-link-title'
import { useSubtasks } from './use-subtasks'

function AddSubtask({ parentId }: { parentId: string }): ReactElement {
  const m = useMessages()
  const [draft, setDraft] = useState('')
  const onChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setDraft(event.target.value)
  }, [])
  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter' && draft.trim() !== '') {
        event.preventDefault()
        void addSubtask(parentId, draft)
        setDraft('')
      }
    },
    [parentId, draft],
  )
  return (
    <div className="text-muted-foreground flex items-center gap-2">
      <Plus aria-hidden="true" className="ml-1 size-4 shrink-0" />
      <Input
        value={draft}
        onChange={onChange}
        onKeyDown={onKeyDown}
        maxLength={MAX_SUBTASK_LENGTH}
        placeholder={m.detail.addSubtask}
        aria-label={m.detail.addSubtask}
        className="h-8 border-transparent bg-transparent px-1.5 shadow-none dark:bg-transparent"
      />
    </div>
  )
}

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
