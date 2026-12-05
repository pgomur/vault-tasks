import { type ReactElement, useCallback } from 'react'
import type { TaskGroup } from '@/features/tasks/views/views'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { SelectBox } from './select-box'
import { useSelection } from './selection-context'

function checkState(all: boolean, chosen: number): boolean | 'indeterminate' {
  if (all) {
    return true
  }
  return chosen > 0 ? 'indeterminate' : false
}

export function GroupSelect({ group }: { group: TaskGroup }): ReactElement | null {
  const m = useMessages()
  const selection = useSelection()
  const { setMany } = selection
  const ids = group.tasks.map((task) => task.id)
  const chosen = ids.filter((id) => selection.selected.has(id)).length
  const all = chosen === ids.length && ids.length > 0
  const onCheckedChange = useCallback(() => {
    setMany(
      group.tasks.map((task) => task.id),
      !all,
    )
  }, [setMany, group.tasks, all])
  if (!selection.enabled) {
    return null
  }
  return (
    <span className={cn('w-9 shrink-0 justify-center lg:flex lg:w-8', selection.mode ? 'flex' : 'hidden')}>
      <SelectBox
        checked={checkState(all, chosen)}
        onCheckedChange={onCheckedChange}
        aria-label={m.selection.selectGroup(group.label)}
        className="size-[18px] lg:size-4"
      />
    </span>
  )
}
