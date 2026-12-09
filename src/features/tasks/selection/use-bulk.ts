import { useCallback, useMemo } from 'react'
import { type TaskPatch, statusPatch, updateTasksWith } from '@/db/tasks'
import { purgeTasks, restoreTasks, trashTasks } from '@/db/trash'
import { releaseAllBlobs } from '@/lib/download'
import type { Priority, Task, TaskStatus, TaskType } from '@/db/types'
import { useSelection } from './selection-context'

export interface Bulk {
  live: string[]
  trashed: string[]
  hasSubtasks: boolean
  setStatus: (status: TaskStatus) => void
  setType: (type: TaskType) => void
  setPriority: (priority: Priority) => void
  setProject: (projectId: string | null) => void
  setDueDate: (dueDate: string | null) => void
  trash: () => void
  restore: () => void
  erase: () => void
}

function apply(ids: readonly string[], patch: TaskPatch): void {
  void updateTasksWith(ids, () => patch)
}

export function useBulk(tasks: readonly Task[]): Bulk {
  const { clear } = useSelection()
  const live = useMemo(() => tasks.filter((task) => task.trashedAt === null).map((task) => task.id), [tasks])
  const trashed = useMemo(() => tasks.filter((task) => task.trashedAt !== null).map((task) => task.id), [tasks])
  const hasSubtasks = tasks.some((task) => task.parentId !== null && task.trashedAt === null)
  const setStatus = useCallback(
    (status: TaskStatus) => {
      void updateTasksWith(live, (task) => (task.status === status ? null : statusPatch(status)))
    },
    [live],
  )
  const setType = useCallback(
    (type: TaskType) => {
      apply(live, { type })
    },
    [live],
  )
  const setPriority = useCallback(
    (priority: Priority) => {
      apply(live, { priority })
    },
    [live],
  )
  const setProject = useCallback(
    (projectId: string | null) => {
      apply(live, { projectId })
    },
    [live],
  )
  const setDueDate = useCallback(
    (dueDate: string | null) => {
      apply(live, { dueDate })
    },
    [live],
  )
  const trash = useCallback(() => {
    clear()
    void trashTasks(live)
  }, [clear, live])
  const restore = useCallback(() => {
    clear()
    void restoreTasks(trashed)
  }, [clear, trashed])
  const erase = useCallback(() => {
    clear()
    void purgeTasks(trashed).then(releaseAllBlobs)
  }, [clear, trashed])
  return { live, trashed, hasSubtasks, setStatus, setType, setPriority, setProject, setDueDate, trash, restore, erase }
}
