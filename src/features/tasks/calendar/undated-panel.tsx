import { type ReactElement, useCallback, useRef } from 'react'
import { updateTask } from '@/db/tasks'
import type { Project, Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { CardList } from './cards/calendar-cards'
import { useTaskDrop } from '@/features/tasks/shared/task-drag'

function clearDate(id: string): void {
  void updateTask(id, { dueDate: null })
}

export function UndatedPanel({
  tasks,
  projects,
}: {
  tasks: readonly Task[]
  projects: readonly Project[]
}): ReactElement {
  const m = useMessages()
  const panel = useRef<HTMLElement>(null)
  const drop = useCallback((id: string) => {
    clearDate(id)
  }, [])
  const over = useTaskDrop(panel, drop)
  return (
    <aside
      ref={panel}
      aria-label={m.calendar.noDate}
      className={cn(
        'flex shrink-0 flex-col overflow-hidden rounded-xl border lg:min-h-0 lg:w-60',
        over && 'bg-accent ring-brand ring-2',
      )}
    >
      <header className="flex items-center justify-between gap-2 border-b px-3 py-2">
        <h2 className="text-foreground/80 text-xs font-semibold lg:text-sm">{m.calendar.noDate}</h2>
        <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs font-medium tabular-nums">
          {tasks.length}
        </span>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-2 p-2">
        <p className="text-muted-foreground hidden px-1 text-[11px] leading-snug lg:block">{m.calendar.noDateHint}</p>
        {tasks.length === 0 ? (
          <p className="text-muted-foreground rounded-lg border border-dashed px-2 py-6 text-center text-xs">
            {m.calendar.noUndated}
          </p>
        ) : (
          <div className="-mr-1 flex min-h-0 flex-col gap-1.5 overflow-y-auto pr-1">
            <CardList tasks={tasks} projects={projects} />
          </div>
        )}
      </div>
    </aside>
  )
}
