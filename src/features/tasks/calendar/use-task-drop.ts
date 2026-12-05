import { type RefObject, useEffect, useState } from 'react'
import { DRAG_TYPE } from '@/features/tasks/board/board-card'

export function useTaskDrop(target: RefObject<HTMLElement | null>, onTaskDrop: (id: string) => void): boolean {
  const [over, setOver] = useState(false)
  useEffect(() => {
    const element = target.current
    const accepts = (event: DragEvent): boolean => event.dataTransfer?.types.includes(DRAG_TYPE) === true
    const enter = (event: DragEvent): void => {
      if (accepts(event)) {
        event.preventDefault()
        setOver(true)
      }
    }
    const leave = (event: DragEvent): void => {
      if (!(event.relatedTarget instanceof Node && element?.contains(event.relatedTarget) === true)) {
        setOver(false)
      }
    }
    const drop = (event: DragEvent): void => {
      const id = event.dataTransfer?.getData(DRAG_TYPE) ?? ''
      setOver(false)
      if (id !== '') {
        event.preventDefault()
        onTaskDrop(id)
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
  }, [target, onTaskDrop])
  return over
}
