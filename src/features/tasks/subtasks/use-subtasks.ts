import { useMemo } from 'react'
import type { Task } from '@/db/types'
import { useTaskSnapshot } from '@/features/tasks/store/task-store'

const NONE: Task[] = []

export function useSubtasks(parentId: string): Task[] {
  const snapshot = useTaskSnapshot()
  return useMemo(() => snapshot?.childrenOf(parentId) ?? NONE, [snapshot, parentId])
}

export function useTask(id: string | null): Task | undefined {
  const snapshot = useTaskSnapshot()
  const task = id === null ? undefined : snapshot?.byId.get(id)
  return task?.deleted === undefined ? task : undefined
}
