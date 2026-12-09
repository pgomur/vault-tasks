import { reloadTasks } from '@/features/tasks/store/task-store'
import { releaseAllBlobs } from '@/lib/download'
import { undoImport } from '../data/import'

export async function undoAndReload(): Promise<void> {
  if (await undoImport()) {
    releaseAllBlobs()
    await reloadTasks()
  }
}
