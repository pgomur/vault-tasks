import { type RefObject, useCallback } from 'react'
import { dropData, useDropTarget } from '@/hooks/use-drop-target'

export const PROJECT_DRAG_TYPE = 'application/x-vault-project'

export type DropSide = 'before' | 'after'

function sideOf(event: DragEvent): DropSide {
  const element = event.currentTarget
  if (!(element instanceof HTMLElement)) {
    return 'before'
  }
  const box = element.getBoundingClientRect()
  return event.clientY < box.top + box.height / 2 ? 'before' : 'after'
}

export function useProjectDrop(
  target: RefObject<HTMLElement | null>,
  onDrop: (id: string, side: DropSide) => void,
  enabled: boolean,
): DropSide | null {
  const drop = useCallback(
    (event: DragEvent) => {
      const id = dropData(event, PROJECT_DRAG_TYPE)
      if (id !== '') {
        onDrop(id, sideOf(event))
      }
    },
    [onDrop],
  )
  return useDropTarget(target, PROJECT_DRAG_TYPE, sideOf, drop, enabled)
}
