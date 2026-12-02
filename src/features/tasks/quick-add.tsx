import { Plus } from 'lucide-react'
import { type ChangeEvent, type ReactElement, type SyntheticEvent, useCallback, useState } from 'react'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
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
    <form onSubmit={onSubmit}>
      <InputGroup className="h-11 rounded-[10px] shadow-none">
        <InputGroupAddon className="pl-3.5">
          <Plus aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          value={title}
          onChange={onChange}
          placeholder={config.placeholder}
          aria-label={m.list.addTask}
          enterKeyHint="done"
          className="text-base md:text-sm"
        />
      </InputGroup>
    </form>
  )
}
