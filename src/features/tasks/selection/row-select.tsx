import { type MouseEvent, type ReactElement, useCallback } from 'react'
import type { Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { SelectBox } from './select-box'
import { useSelection } from './selection-context'

export function RowSelect({ task }: { task: Task }): ReactElement | null {
  const m = useMessages()
  const selection = useSelection()
  const { toggle } = selection
  const onClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault()
      toggle(task.id, event.shiftKey)
    },
    [toggle, task.id],
  )
  if (!selection.enabled) {
    return null
  }
  return (
    <span
      className={cn(
        'h-11 w-9 shrink-0 items-center justify-center lg:flex lg:h-8 lg:w-8',
        selection.mode ? 'flex' : 'hidden',
      )}
    >
      <SelectBox
        checked={selection.selected.has(task.id)}
        onClick={onClick}
        aria-label={m.selection.select(task.title)}
        className="size-[18px] lg:size-4"
      />
    </span>
  )
}
