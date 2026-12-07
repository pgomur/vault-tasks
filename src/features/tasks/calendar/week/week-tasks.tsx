import { type ReactElement, useRef } from 'react'
import type { Project, Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import type { CardVariant } from '../cards/calendar-card'
import { CardList } from '../cards/calendar-cards'
import { compactCapacity, rowCapacity } from './row-capacity'
import { useElementSize } from '@/hooks/use-element-size'
import { WeekMore } from './week-more'

interface WeekTasksProps {
  date: string
  tasks: readonly Task[]
  projects: readonly Project[]
  variant: CardVariant
}

const CARD = 'lg:w-56'

export function WeekTasks({ date, tasks, projects, variant }: WeekTasksProps): ReactElement {
  const m = useMessages()
  const strip = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(strip)
  const shown = variant === 'list' ? compactCapacity(tasks.length) : rowCapacity(width, tasks.length)
  const hidden = tasks.length - shown
  return (
    <div ref={strip} className="flex min-w-0 flex-1 flex-col gap-1.5 lg:flex-row lg:items-stretch">
      {tasks.length === 0 ? (
        <p className="text-muted-foreground/70 hidden flex-1 items-center justify-center rounded-lg border border-dashed text-xs lg:flex">
          {m.calendar.emptyDay}
        </p>
      ) : (
        <CardList tasks={tasks.slice(0, shown)} projects={projects} cardClassName={CARD} variant={variant} />
      )}
      {hidden > 0 ? <WeekMore date={date} hidden={hidden} tasks={tasks} projects={projects} /> : null}
    </div>
  )
}
