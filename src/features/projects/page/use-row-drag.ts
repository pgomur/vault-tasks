import { type DragEvent, type RefObject, useCallback, useRef } from 'react'
import { moveProject } from '@/db/projects'
import type { Project } from '@/db/types'
import { type DropSide, PROJECT_DRAG_TYPE, useProjectDrop } from './use-project-drop'

export interface RowDrag {
  row: RefObject<HTMLLIElement | null>
  over: DropSide | null
  onDragStart: (event: DragEvent<HTMLButtonElement>) => void
}

export function useRowDrag(project: Project, nextId: string | null): RowDrag {
  const row = useRef<HTMLLIElement>(null)
  const onDrop = useCallback(
    (id: string, side: DropSide) => {
      if (id !== project.id) {
        void moveProject(id, side === 'before' ? project.id : nextId)
      }
    },
    [project.id, nextId],
  )
  const over = useProjectDrop(row, onDrop, project.archivedAt === null)
  const onDragStart = useCallback(
    (event: DragEvent<HTMLButtonElement>) => {
      event.dataTransfer.setData(PROJECT_DRAG_TYPE, project.id)
      event.dataTransfer.effectAllowed = 'move'
      if (row.current !== null) {
        event.dataTransfer.setDragImage(row.current, 24, 24)
      }
    },
    [project.id],
  )
  return { row, over, onDragStart }
}
