import { db, type VaultDB } from '@/db/db'
import { type ImportMode, mergeAll, replaceAll } from './apply'
import { buildPayload, type ParsedPayload, parsePayload } from './payload'
import { gunzip, gzip, readVault } from './read-vault'

async function saveUndo(database: VaultDB): Promise<() => Promise<void>> {
  const now = Date.now()
  const snapshot = await gzip(buildPayload(await readVault(database), now))
  return async () => {
    await database.meta.bulkPut([
      { key: 'importUndo', value: snapshot },
      { key: 'importUndoAt', value: now },
    ])
  }
}

export async function importVault(parsed: ParsedPayload, mode: ImportMode, database: VaultDB = db): Promise<void> {
  const before = await saveUndo(database)
  await (mode === 'merge' ? mergeAll(parsed, database, before) : replaceAll(parsed, database, before))
}

export async function undoImport(database: VaultDB = db): Promise<boolean> {
  const entry = await database.meta.get('importUndo')
  if (!(entry?.value instanceof ArrayBuffer)) {
    return false
  }
  const parsed = await parsePayload(await gunzip(entry.value))
  await replaceAll(parsed, database, async () => {
    await database.meta.bulkDelete(['importUndo', 'importUndoAt'])
  })
  return true
}

export async function discardUndo(database: VaultDB = db): Promise<void> {
  await database.meta.bulkDelete(['importUndo', 'importUndoAt'])
}
