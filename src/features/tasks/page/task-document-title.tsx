import type { Task } from '@/db/types'
import { useTaskKey } from '@/features/tasks/keys/task-keys-context'
import { useDocumentTitle } from '@/hooks/use-document-title'

export function TaskDocumentTitle({ task }: { task: Task }): null {
  const key = useTaskKey(task.id)
  useDocumentTitle(`${key} - ${task.title}`)
  return null
}
