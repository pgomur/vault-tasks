import { type ChangeEvent, type ReactElement, useCallback, useState } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { updateTask } from '@/db/tasks'
import type { Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { fieldLabelClass } from './form-styles'

function useDraft(
  initial: string,
): [string, (event: ChangeEvent<HTMLTextAreaElement>) => void, (value: string) => void] {
  const [draft, setDraft] = useState(initial)
  const onChange = useCallback((event: ChangeEvent<HTMLTextAreaElement>) => {
    setDraft(event.target.value)
  }, [])
  return [draft, onChange, setDraft]
}

export function TitleField({ task }: { task: Task }): ReactElement {
  const m = useMessages()
  const [draft, onChange, setDraft] = useDraft(task.title)
  const save = useCallback(() => {
    const title = draft.trim()
    if (title === '') {
      setDraft(task.title)
      return
    }
    if (title !== task.title) {
      void updateTask(task.id, { title })
    }
  }, [draft, setDraft, task.id, task.title])
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <label htmlFor={`title-${task.id}`} className={fieldLabelClass}>
        {m.detail.title}
      </label>
      <textarea
        id={`title-${task.id}`}
        rows={2}
        value={draft}
        onChange={onChange}
        onBlur={save}
        className="resize-none bg-transparent text-lg leading-snug font-semibold tracking-tight outline-none"
      />
    </div>
  )
}

export function NotesField({ task }: { task: Task }): ReactElement {
  const m = useMessages()
  const [draft, onChange] = useDraft(task.notes)
  const save = useCallback(() => {
    if (draft !== task.notes) {
      void updateTask(task.id, { notes: draft })
    }
  }, [draft, task.id, task.notes])
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`notes-${task.id}`} className={fieldLabelClass}>
        {m.detail.notes}
      </label>
      <Textarea
        id={`notes-${task.id}`}
        rows={4}
        value={draft}
        onChange={onChange}
        onBlur={save}
        placeholder={m.detail.notesPlaceholder}
        className="resize-y"
      />
    </div>
  )
}
