import { type DragEvent, type MouseEvent, useMemo } from 'react'
import type { Task } from '@/db/types'
import { useTaskOpener } from '@/features/tasks/page/use-task-opener'
import { useTaskDrag } from '@/features/tasks/shared/task-drag'

interface CalendarButtonProps {
  type: 'button'
  draggable: true
  title: string
  onDragStart: (event: DragEvent<HTMLElement>) => void
  onClick: (event: MouseEvent) => void
  onAuxClick: (event: MouseEvent) => void
}

export function useCalendarButton(task: Task, onSelect: (id: string) => void): CalendarButtonProps {
  const { onClick, onAuxClick } = useTaskOpener(task.id, onSelect)
  const onDragStart = useTaskDrag(task.id)
  return useMemo(
    () => ({ type: 'button', draggable: true, title: task.title, onDragStart, onClick, onAuxClick }),
    [task.title, onDragStart, onClick, onAuxClick],
  )
}
