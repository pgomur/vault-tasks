import { type RefObject, useEffect, useState } from 'react'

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
  const [over, setOver] = useState<DropSide | null>(null)
  useEffect(() => {
    const element = enabled ? target.current : null
    const accepts = (event: DragEvent): boolean => event.dataTransfer?.types.includes(PROJECT_DRAG_TYPE) === true
    const enter = (event: DragEvent): void => {
      if (accepts(event)) {
        event.preventDefault()
        setOver(sideOf(event))
      }
    }
    const leave = (event: DragEvent): void => {
      if (!(event.relatedTarget instanceof Node && element?.contains(event.relatedTarget) === true)) {
        setOver(null)
      }
    }
    const drop = (event: DragEvent): void => {
      const id = event.dataTransfer?.getData(PROJECT_DRAG_TYPE) ?? ''
      setOver(null)
      if (id !== '') {
        event.preventDefault()
        onDrop(id, sideOf(event))
      }
    }
    element?.addEventListener('dragover', enter)
    element?.addEventListener('dragleave', leave)
    element?.addEventListener('drop', drop)
    return () => {
      element?.removeEventListener('dragover', enter)
      element?.removeEventListener('dragleave', leave)
      element?.removeEventListener('drop', drop)
    }
  }, [target, onDrop, enabled])
  return over
}
