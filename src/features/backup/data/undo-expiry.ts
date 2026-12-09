import { db, type VaultDB } from '@/db/db'

export const UNDO_DAYS = 5
const DAY_MS = 86_400_000

export function undoExpiresAt(importedAt: number): number {
  return importedAt + UNDO_DAYS * DAY_MS
}

async function expire(now: number, database: VaultDB): Promise<void> {
  const entry = await database.meta.get('importUndoAt')
  if (typeof entry?.value === 'number' && now >= undoExpiresAt(entry.value)) {
    await database.meta.bulkDelete(['importUndo', 'importUndoAt'])
  }
}

export function expireImportUndo(now: number, database: VaultDB = db): Promise<boolean> {
  return expire(now, database).then(
    () => true,
    () => false,
  )
}

export async function changesSince(importedAt: number, database: VaultDB = db): Promise<number> {
  const [tasks, projects, files] = await Promise.all([
    database.tasks.where('updatedAt').above(importedAt).count(),
    database.projects.where('updatedAt').above(importedAt).count(),
    database.attachments.filter((file) => file.createdAt > importedAt || (file.deleted ?? 0) > importedAt).count(),
  ])
  return tasks + projects + files
}
