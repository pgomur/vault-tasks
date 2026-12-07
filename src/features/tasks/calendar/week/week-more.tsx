import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import type { Project, Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { CardList } from '../cards/calendar-cards'
import { dayLabel } from '../calendar-dates'

interface WeekMoreProps {
  date: string
  hidden: number
  tasks: readonly Task[]
  projects: readonly Project[]
}

export function WeekMore({ date, hidden, tasks, projects }: WeekMoreProps): ReactElement {
  const m = useMessages()
  const label = dayLabel(date, m.dates.locale)
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="text-muted-foreground hover:text-foreground h-auto min-h-10 shrink-0 border-dashed text-sm font-medium shadow-none lg:w-22"
        >
          {m.calendar.more(hidden)}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex w-80 flex-col gap-2 p-2">
        <p className="text-muted-foreground px-1 text-xs font-medium first-letter:uppercase">
          {m.calendar.dayTasks(label)} · {tasks.length}
        </p>
        <div className="-mr-1 flex max-h-[min(28rem,60vh)] flex-col gap-1.5 overflow-y-auto pr-1">
          <CardList tasks={tasks} projects={projects} />
        </div>
      </PopoverContent>
    </Popover>
  )
}
