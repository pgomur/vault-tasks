import { type ReactElement, useMemo } from 'react'
import type { Project, Task } from '@/db/types'
import { CalendarCard, type CardVariant } from './calendar-card'
import { useCalendar } from '../calendar-context'

interface CardListProps {
  tasks: readonly Task[]
  projects: readonly Project[]
  cardClassName?: string
  variant?: CardVariant
}

export function CardList({ tasks, projects, cardClassName, variant }: CardListProps): ReactElement {
  const { selectedId, onSelect } = useCalendar()
  const byId = useMemo(() => new Map(projects.map((project) => [project.id, project])), [projects])
  return (
    <>
      {tasks.map((task) => (
        <CalendarCard
          key={task.id}
          task={task}
          project={task.projectId === null ? undefined : byId.get(task.projectId)}
          selected={task.id === selectedId}
          onSelect={onSelect}
          className={cardClassName}
          variant={variant}
        />
      ))}
    </>
  )
}
