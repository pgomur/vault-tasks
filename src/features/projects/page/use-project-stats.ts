import { useCallback, useMemo } from 'react'
import { useTaskSnapshot } from '@/features/tasks/store/task-store'

export interface ProjectStats {
  pending: number
  done: number
  total: number
}

const EMPTY: ProjectStats = { pending: 0, done: 0, total: 0 }

export function useProjectStats(): (projectId: string) => ProjectStats {
  const snapshot = useTaskSnapshot()
  const stats = useMemo(() => {
    const result = new Map<string, ProjectStats>()
    const add = (projectId: string | null, key: 'pending' | 'done' | null): void => {
      if (projectId === null) {
        return
      }
      const current = result.get(projectId) ?? { ...EMPTY }
      current.total += 1
      if (key !== null) {
        current[key] += 1
      }
      result.set(projectId, current)
    }
    for (const task of snapshot?.index.pending ?? []) {
      add(task.projectId, 'pending')
    }
    for (const task of snapshot?.index.done ?? []) {
      add(task.projectId, 'done')
    }
    for (const task of snapshot?.index.trashed ?? []) {
      add(task.projectId, null)
    }
    return result
  }, [snapshot])
  return useCallback((projectId: string) => stats.get(projectId) ?? EMPTY, [stats])
}
