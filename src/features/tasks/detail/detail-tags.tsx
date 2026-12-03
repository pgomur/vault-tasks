import { X } from 'lucide-react'
import { type ChangeEvent, type KeyboardEvent, type ReactElement, useCallback, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { updateTask } from '@/db/tasks'
import type { Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { normalizeTag } from '@/features/tasks/shared/tags'

function TagChip({ task, tag }: { task: Task; tag: string }): ReactElement {
  const m = useMessages()
  const remove = useCallback(() => {
    void updateTask(task.id, { tags: task.tags.filter((t) => t !== tag) })
  }, [task.id, task.tags, tag])
  return (
    <Badge variant="secondary" className="gap-0.5 rounded-full pr-0.5 font-normal">
      #{tag}
      <Button
        variant="ghost"
        size="icon"
        onClick={remove}
        aria-label={m.detail.removeTag(tag)}
        className="size-5 rounded-full [&_svg:not([class*='size-'])]:size-3"
      >
        <X aria-hidden="true" />
      </Button>
    </Badge>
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
      <Input
        value={draft}
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder={m.detail.addTagPlaceholder}
        aria-label={m.detail.addTag}
        className="h-7 w-24 rounded-full border-dashed px-2.5 text-xs shadow-none md:text-xs"
      />
    </div>
  )
}
