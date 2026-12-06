import { type RefObject, useEffect, useState } from 'react'

export const ANY_POSITION = (): true => true

export function dropData(event: DragEvent, type: string): string {
  return event.dataTransfer?.getData(type) ?? ''
}

export function useDropTarget<T>(
  target: RefObject<HTMLElement | null>,
  type: string,
  hover: (event: DragEvent) => T,
  onDrop: (event: DragEvent) => void,
  enabled = true,
): T | null {
  const [over, setOver] = useState<T | null>(null)
  useEffect(() => {
    const element = enabled ? target.current : null
    const accepts = (event: DragEvent): boolean => event.dataTransfer?.types.includes(type) === true
    const enter = (event: DragEvent): void => {
      if (accepts(event)) {
        event.preventDefault()
        setOver(() => hover(event))
      }
    }
    const leave = (event: DragEvent): void => {
      if (!(event.relatedTarget instanceof Node && element?.contains(event.relatedTarget) === true)) {
        setOver(null)
      }
    }
    const drop = (event: DragEvent): void => {
      setOver(null)
      if (accepts(event)) {
        event.preventDefault()
        onDrop(event)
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
  }, [target, type, hover, onDrop, enabled])
  return over
}
