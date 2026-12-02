import { type ReactElement, useCallback, useId } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { setTaskDone } from '@/db/tasks'
import type { Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'

export function TaskCheck({ task }: { task: Task }): ReactElement {
  const m = useMessages()
  const id = useId()
  const done = task.status === 'done'
  const onCheckedChange = useCallback(
    (checked: boolean | 'indeterminate') => {
      void setTaskDone(task.id, checked === true)
    },
    [task.id],
  )
  return (
    <Label htmlFor={id} className="size-11 shrink-0 cursor-pointer justify-center lg:size-8">
      <Checkbox
        id={id}
        checked={done}
        onCheckedChange={onCheckedChange}
        aria-label={done ? m.list.reopen(task.title) : m.list.complete(task.title)}
        className={cn(
          'size-[22px] rounded-full border-[1.5px] shadow-none lg:size-[18px] dark:bg-transparent',
          'data-[state=checked]:border-brand data-[state=checked]:bg-brand data-[state=checked]:text-background dark:data-[state=checked]:bg-brand',
          '[&_svg]:size-3 [&_svg]:stroke-[4] lg:[&_svg]:size-2.5',
          task.priority === 1 ? 'border-warning' : 'border-check',
        )}
      />
    </Label>
  )
}
