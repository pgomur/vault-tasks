import { type DragEvent, useCallback } from 'react'
import { DRAG_TYPE } from '@/features/tasks/board/board-card'

export function useTaskDrag(id: string): (event: DragEvent<HTMLElement>) => void {
  return useCallback(
    (event: DragEvent<HTMLElement>) => {
      event.dataTransfer.setData(DRAG_TYPE, id)
      event.dataTransfer.effectAllowed = 'move'
    },
    [id],
  )
}
