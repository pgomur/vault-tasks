import { useCallback, useMemo, useState } from 'react'
import { moveProject, setProjectArchived } from '@/db/projects'
import type { Project } from '@/db/types'

export interface Neighbors {
  previousId: string | null
  nextId: string | null
  afterNextId: string | null
}

export interface ProjectActions {
  edit: () => void
  remove: () => void
  toggleArchive: () => void
  moveUp?: () => void
  moveDown?: () => void
}

export interface ProjectDialogs {
  editing: boolean
  removing: boolean
  setEditing: (open: boolean) => void
  setRemoving: (open: boolean) => void
}

export function useProjectActions(project: Project, neighbors: Neighbors): [ProjectActions, ProjectDialogs] {
  const [editing, setEditing] = useState(false)
  const [removing, setRemoving] = useState(false)
  const { previousId, nextId, afterNextId } = neighbors
  const edit = useCallback(() => {
    setEditing(true)
  }, [])
  const remove = useCallback(() => {
    setRemoving(true)
  }, [])
  const toggleArchive = useCallback(() => {
    void setProjectArchived(project.id, project.archivedAt === null)
  }, [project.id, project.archivedAt])
  const moveUp = useCallback(() => {
    void moveProject(project.id, previousId)
  }, [project.id, previousId])
  const moveDown = useCallback(() => {
    void moveProject(project.id, afterNextId)
  }, [project.id, afterNextId])
  const actions = useMemo<ProjectActions>(
    () => ({
      edit,
      remove,
      toggleArchive,
      moveUp: previousId === null ? undefined : moveUp,
      moveDown: nextId === null ? undefined : moveDown,
    }),
    [edit, remove, toggleArchive, moveUp, moveDown, previousId, nextId],
  )
  const dialogs = useMemo<ProjectDialogs>(() => ({ editing, removing, setEditing, setRemoving }), [editing, removing])
  return [actions, dialogs]
}
