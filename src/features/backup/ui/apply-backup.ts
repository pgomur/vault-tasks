import { reloadTasks } from '@/features/tasks/store/task-store'
import { releaseAllBlobs } from '@/lib/download'
import type { ImportMode } from '../data/apply'
import { importVault } from '../data/import'
import type { ParsedPayload } from '../data/payload'

export async function applyBackup(parsed: ParsedPayload, mode: ImportMode): Promise<void> {
  await importVault(parsed, mode)
  releaseAllBlobs()
  await reloadTasks()
}
