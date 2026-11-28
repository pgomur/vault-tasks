import { X } from 'lucide-react'
import { type ChangeEvent, type KeyboardEvent, type ReactElement, useCallback, useState } from 'react'
import { updateTask } from '@/db/tasks'
import type { Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { normalizeTag } from './tags'

function TagChip({ task, tag }: { task: Task; tag: string }): ReactElement {
  const m = useMessages()
  const remove = useCallback(() => {
    void updateTask(task.id, { tags: task.tags.filter((t) => t !== tag) })
  }, [task.id, task.tags, tag])
  return (
    <span className="bg-accent flex items-center gap-1 rounded-full py-0.5 pr-1 pl-2 text-xs">
      #{tag}
      <button
        type="button"
        onClick={remove}
        aria-label={m.detail.removeTag(tag)}
        className="cursor-pointer rounded-full p-0.5"
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    </span>
  )
}

export function TagsField({ task }: { task: Task }): ReactElement {
  const m = useMessages()
  const [draft, setDraft] = useState('')
  const onChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setDraft(event.target.value)
  }, [])
  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key !== 'Enter') {
        return
      }
      event.preventDefault()
      const tag = normalizeTag(draft)
      if (tag !== '' && !task.tags.includes(tag)) {
        void updateTask(task.id, { tags: [...task.tags, tag] })
      }
      setDraft('')
    },
    [draft, task.id, task.tags],
  )
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {task.tags.map((tag) => (
        <TagChip key={tag} task={task} tag={tag} />
      ))}
      <input
        value={draft}
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder={m.detail.addTagPlaceholder}
        aria-label={m.detail.addTag}
        className="placeholder:text-muted-foreground h-7 w-24 rounded-full border border-dashed bg-transparent px-2.5 text-xs outline-none"
      />
    </div>
  )
}
