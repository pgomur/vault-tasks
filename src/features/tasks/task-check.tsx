import { Check } from 'lucide-react'
import { type ReactElement, useCallback } from 'react'
import { setTaskDone } from '@/db/tasks'
import type { Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'

function ringClass(task: Task): string {
  if (task.status === 'done') {
    return 'border-brand bg-brand text-background'
  }
  return task.priority === 1 ? 'border-warning' : 'border-check'
}

export function TaskCheck({ task }: { task: Task }): ReactElement {
  const m = useMessages()
  const done = task.status === 'done'
  const toggle = useCallback(() => {
    void setTaskDone(task.id, !done)
  }, [task.id, done])
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={done}
      aria-label={done ? m.list.reopen(task.title) : m.list.complete(task.title)}
      className="flex size-11 shrink-0 cursor-pointer items-center justify-center lg:size-8"
    >
      <span
        className={cn(
          'flex size-[22px] items-center justify-center rounded-full border-[1.5px] transition-colors lg:size-[18px]',
          ringClass(task),
        )}
      >
        {done ? <Check className="size-3 lg:size-2.5" strokeWidth={4} aria-hidden="true" /> : null}
      </span>
    </button>
  )
}
