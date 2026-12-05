import { type DragEvent, type ReactElement, useCallback, useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { setTaskStatus } from '@/db/tasks'
import { TASK_STATUSES, type Project, type Task, type TaskStatus } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { BoardCard, DRAG_TYPE } from './board-card'
import { VirtualScrollList } from '@/components/virtual-list/virtual-scroll-list'
import { STATUS_DOT_CLASS } from '@/features/tasks/shared/task-meta'

interface TaskBoardProps {
  tasks: readonly Task[]
  projects: Project[]
  today: string
  selectedId: string | null
  onSelect: (id: string) => void
}

interface ColumnProps extends Omit<TaskBoardProps, 'tasks' | 'projects'> {
  status: TaskStatus
  tasks: readonly Task[]
  projectsById: Map<string, Project>
}

function useDropTarget(status: TaskStatus): {
  over: boolean
  onDragOver: (event: DragEvent<HTMLElement>) => void
  onDragLeave: () => void
  onDrop: (event: DragEvent<HTMLElement>) => void
} {
  const [over, setOver] = useState(false)
  const onDragOver = useCallback((event: DragEvent<HTMLElement>) => {
    if (event.dataTransfer.types.includes(DRAG_TYPE)) {
      event.preventDefault()
      setOver(true)
    }
  }, [])
  const onDragLeave = useCallback(() => {
    setOver(false)
  }, [])
  const onDrop = useCallback(
    (event: DragEvent<HTMLElement>) => {
      event.preventDefault()
      setOver(false)
      const id = event.dataTransfer.getData(DRAG_TYPE)
      if (id !== '') {
        void setTaskStatus(id, status)
      }
    },
    [status],
  )
  return { over, onDragOver, onDragLeave, onDrop }
}

function BoardColumn({ status, tasks, projectsById, today, selectedId, onSelect }: ColumnProps): ReactElement {
  const m = useMessages()
  const { over, onDragOver, onDragLeave, onDrop } = useDropTarget(status)
  const renderItem = useCallback(
    (task: Task) => (
      <div className="pb-2">
        <BoardCard
          task={task}
          project={task.projectId === null ? undefined : projectsById.get(task.projectId)}
          today={today}
          selected={task.id === selectedId}
          onSelect={onSelect}
        />
      </div>
    ),
    [projectsById, today, selectedId, onSelect],
  )
  return (
    <Card
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cn(
        'bg-sidebar w-[300px] shrink-0 snap-start gap-1 rounded-[14px] p-2.5 shadow-none lg:max-h-full lg:min-h-0 lg:w-auto lg:rounded-xl',
        over && 'border-brand',
      )}
    >
      <section aria-label={m.status[status]} className="contents">
        <h2 className="text-muted-foreground flex items-center gap-2 px-1 pt-0.5 pb-1 text-[11px] font-semibold tracking-wider uppercase">
          <span aria-hidden="true" className={cn('size-2 rounded-full', STATUS_DOT_CLASS[status])} />
          {m.status[status]}
          <span className="font-medium">{tasks.length}</span>
        </h2>
        <VirtualScrollList
          items={tasks}
          estimateSize={104}
          renderItem={renderItem}
          className="-mx-1 max-h-[calc(100svh-17rem)] px-1 lg:max-h-none lg:min-h-0 lg:flex-1"
        />
      </section>
    </Card>
  )
}

const NO_TASKS: Task[] = []

function groupByStatus(tasks: readonly Task[]): Map<TaskStatus, Task[]> {
  const groups = new Map<TaskStatus, Task[]>()
  for (const task of tasks.filter((item) => item.trashedAt === null)) {
    const list = groups.get(task.status)
    if (list === undefined) {
      groups.set(task.status, [task])
    } else {
      list.push(task)
    }
  }
  return groups
}

export function TaskBoard({ tasks, projects, today, selectedId, onSelect }: TaskBoardProps): ReactElement {
  const projectsById = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects])
  const byStatus = useMemo(() => groupByStatus(tasks), [tasks])
  return (
    <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 items-start gap-2.5 overflow-x-auto px-4 lg:mx-0 lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-[repeat(4,minmax(200px,1fr))] lg:grid-rows-[minmax(0,1fr)] lg:gap-3 lg:px-0">
      {TASK_STATUSES.map((status) => (
        <BoardColumn
          key={status}
          status={status}
          tasks={byStatus.get(status) ?? NO_TASKS}
          projectsById={projectsById}
          today={today}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}
