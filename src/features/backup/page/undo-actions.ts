import { reloadTasks } from '@/features/tasks/store/task-store'
import { undoImport } from '../data/import'

export async function undoAndReload(): Promise<void> {
  if (await undoImport()) {
    await reloadTasks()
  }
}
