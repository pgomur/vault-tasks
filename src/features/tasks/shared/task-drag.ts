import { type DragEvent, type RefObject, useCallback } from 'react'
import { ANY_POSITION, dropData, useDropTarget } from '@/hooks/use-drop-target'

const TASK_DRAG_TYPE = 'application/x-vault-task'

export function useTaskDrag(id: string): (event: DragEvent<HTMLElement>) => void {
  return useCallback(
    (event: DragEvent<HTMLElement>) => {
      event.dataTransfer.setData(TASK_DRAG_TYPE, id)
      event.dataTransfer.effectAllowed = 'move'
    },
    [id],
  )
}

export function useTaskDrop(target: RefObject<HTMLElement | null>, onTaskDrop: (id: string) => void): boolean {
  const drop = useCallback(
    (event: globalThis.DragEvent) => {
      const id = dropData(event, TASK_DRAG_TYPE)
      if (id !== '') {
        onTaskDrop(id)
      }
    },
    [onTaskDrop],
  )
  return useDropTarget(target, TASK_DRAG_TYPE, ANY_POSITION, drop) !== null
}
