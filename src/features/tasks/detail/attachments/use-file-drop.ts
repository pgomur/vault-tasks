import { type RefObject, useCallback } from 'react'
import { ANY_POSITION, useDropTarget } from '@/hooks/use-drop-target'

export function useFileDrop(target: RefObject<HTMLElement | null>, onFiles: (files: File[]) => void): boolean {
  const drop = useCallback(
    (event: DragEvent) => {
      onFiles([...(event.dataTransfer?.files ?? [])])
    },
    [onFiles],
  )
  return useDropTarget(target, 'Files', ANY_POSITION, drop) !== null
}
