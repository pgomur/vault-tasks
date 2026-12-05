import { type ChangeEvent, type ReactElement, useCallback, useState } from 'react'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { LengthCounter } from '@/components/length-counter'
import { TASK_TITLE_MAX } from '@/db/limits'
import { updateTask } from '@/db/tasks'
import type { Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'

function useDraft(
  initial: string,
): [string, (event: ChangeEvent<HTMLTextAreaElement>) => void, (value: string) => void] {
  const [draft, setDraft] = useState(initial)
  const onChange = useCallback((event: ChangeEvent<HTMLTextAreaElement>) => {
    setDraft(event.target.value)
  }, [])
  return [draft, onChange, setDraft]
}

export function TitleField({ task, large = false }: { task: Task; large?: boolean }): ReactElement {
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
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={`title-${task.id}`} className="text-muted-foreground text-xs">
        {m.detail.title}
      </Label>
      <Textarea
        id={`title-${task.id}`}
        rows={2}
        maxLength={TASK_TITLE_MAX}
        value={draft}
        onChange={onChange}
        onBlur={save}
        className={cn(
          'min-h-0 resize-none border-transparent px-2 py-1 -mx-2 leading-snug font-semibold tracking-tight shadow-none dark:bg-transparent',
          large ? 'text-2xl md:text-2xl' : 'text-lg md:text-lg',
        )}
      />
      <LengthCounter length={draft.length} max={TASK_TITLE_MAX} className="self-end" />
    </div>
  )
}

export function NotesField({ task, tall = false }: { task: Task; tall?: boolean }): ReactElement {
  const m = useMessages()
  const [draft, onChange] = useDraft(task.notes)
  const save = useCallback(() => {
    if (draft !== task.notes) {
      void updateTask(task.id, { notes: draft })
    }
  }, [draft, task.id, task.notes])
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={`notes-${task.id}`} className="text-muted-foreground text-xs">
        {m.detail.notes}
      </Label>
      <Textarea
        id={`notes-${task.id}`}
        rows={4}
        value={draft}
        onChange={onChange}
        onBlur={save}
        placeholder={m.detail.notesPlaceholder}
        className={cn('resize-y', tall && 'min-h-72')}
      />
    </div>
  )
}
