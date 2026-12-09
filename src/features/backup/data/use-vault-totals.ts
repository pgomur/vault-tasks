import { useLiveQuery } from 'dexie-react-hooks'
import { db, type VaultDB } from '@/db/db'
import { type ExportSummary, summarizeExport } from './export-summary'
import { type Counts, liveCounts } from './plan'

async function readRecords(database: VaultDB) {
  const [tasks, projects, attachments] = await Promise.all([
    database.tasks.toArray(),
    database.projects.toArray(),
    database.attachments.toArray(),
  ])
  return { tasks, projects, attachments }
}

export async function readTotals(database: VaultDB = db): Promise<Counts> {
  return liveCounts(await readRecords(database))
}

export function useExportSummary(): ExportSummary | undefined {
  return useLiveQuery(async () => summarizeExport(await readRecords(db)), [])
}
