import { type RefObject, useCallback } from 'react'
import { DRAG_TYPE } from '@/features/tasks/board/board-card'
import { ANY_POSITION, dropData, useDropTarget } from '@/hooks/use-drop-target'

export function useTaskDrop(target: RefObject<HTMLElement | null>, onTaskDrop: (id: string) => void): boolean {
  const drop = useCallback(
    (event: DragEvent) => {
      const id = dropData(event, DRAG_TYPE)
      if (id !== '') {
        onTaskDrop(id)
      }
    },
    [onTaskDrop],
  )
  return useDropTarget(target, DRAG_TYPE, ANY_POSITION, drop) !== null
}
