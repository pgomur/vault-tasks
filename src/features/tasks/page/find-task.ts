import type { Task } from '@/db/types'
import { idMatchesKey, parseKeyQuery } from '@/features/tasks/keys/task-key'

export function findTaskByKey(tasks: Iterable<Task>, key: string): Task | undefined {
  const keyHex = parseKeyQuery(key)
  if (keyHex === null) {
    return undefined
  }
  let found: Task | undefined
  for (const task of tasks) {
    if (task.deleted === undefined && idMatchesKey(task.id, keyHex)) {
      if (found !== undefined) {
        return undefined
      }
      found = task
    }
  }
  return found
}
