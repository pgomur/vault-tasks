import { type RefObject, useCallback } from 'react'
import { updateTask } from '@/db/tasks'
import { useTaskDrop } from './use-task-drop'

export function useDayDrop(target: RefObject<HTMLElement | null>, date: string): boolean {
  const move = useCallback(
    (id: string) => {
      void updateTask(id, { dueDate: date })
    },
    [date],
  )
  return useTaskDrop(target, move)
}
