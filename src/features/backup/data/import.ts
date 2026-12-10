import { observeTick } from '@/db/clock'
import { db, type VaultDB } from '@/db/db'
import type { Stamp } from '@/db/types'
import { type ImportMode, mergeAll, replaceAll } from './apply'
import { buildPayload, type ParsedPayload, parsePayload } from './payload'
import { gunzip, gzip, readVault } from './read-vault'

async function saveUndo(database: VaultDB): Promise<() => Promise<void>> {
  const now = Date.now()
  const snapshot = await (await gzip(buildPayload(await readVault(database), now))).arrayBuffer()
  return async () => {
    await database.meta.bulkPut([
      { key: 'importUndo', value: snapshot },
      { key: 'importUndoAt', value: now },
    ])
  }
}

function latestStamp(parsed: ParsedPayload): number {
  const records: ReadonlyArray<{ ts: Partial<Record<string, Stamp>>; deleted?: Stamp }> = [
    ...parsed.manifest.tasks,
    ...parsed.manifest.projects,
  ]
  return records.reduce(
    (latest, record) =>
      Math.max(latest, record.deleted?.t ?? 0, ...Object.values(record.ts).map((stamp) => stamp?.t ?? 0)),
    0,
  )
}

export async function importVault(parsed: ParsedPayload, mode: ImportMode, database: VaultDB = db): Promise<void> {
  const before = await saveUndo(database)
  await (mode === 'merge' ? mergeAll(parsed, database, before) : replaceAll(parsed, database, before))
  observeTick(latestStamp(parsed))
}

export async function undoImport(database: VaultDB = db): Promise<boolean> {
  const entry = await database.meta.get('importUndo')
  const stored = entry?.value instanceof ArrayBuffer ? new Blob([entry.value]) : entry?.value
  if (!(stored instanceof Blob)) {
    return false
  }
  const parsed = await parsePayload(await gunzip(stored))
  await replaceAll(parsed, database, async () => {
    await database.meta.bulkDelete(['importUndo', 'importUndoAt'])
  })
  return true
}

export async function discardUndo(database: VaultDB = db): Promise<void> {
  await database.meta.bulkDelete(['importUndo', 'importUndoAt'])
}
