import { Plus } from 'lucide-react'
import { type ChangeEvent, type SyntheticEvent, type ReactElement, useCallback, useState } from 'react'
import { createTask } from '@/db/tasks'
import { useMessages } from '@/i18n/locale'
import type { ViewModel } from './views'

export function QuickAdd({ config }: { config: NonNullable<ViewModel['quickAdd']> }): ReactElement {
  const m = useMessages()
  const [title, setTitle] = useState('')
  const onChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setTitle(event.target.value)
  }, [])
  const onSubmit = useCallback(
    (event: SyntheticEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (title.trim() === '') {
        return
      }
      void createTask({ ...config.defaults, title })
      setTitle('')
    },
    [title, config.defaults],
  )
  return (
    <form
      onSubmit={onSubmit}
      className="text-muted-foreground focus-within:border-ring flex h-11 items-center gap-3 rounded-[10px] border px-3.5"
    >
      <Plus className="size-4 shrink-0" aria-hidden="true" />
      <input
        value={title}
        onChange={onChange}
        placeholder={config.placeholder}
        aria-label={m.list.addTask}
        enterKeyHint="done"
        className="text-foreground placeholder:text-muted-foreground h-full min-w-0 flex-1 bg-transparent outline-none"
      />
    </form>
  )
}
