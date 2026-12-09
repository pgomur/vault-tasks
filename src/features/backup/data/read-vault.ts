import { db, type VaultDB } from '@/db/db'
import type { VaultContents } from './payload'

export function readVault(database: VaultDB = db): Promise<VaultContents> {
  const tables = [database.tasks, database.projects, database.attachments, database.attachmentData]
  return database.transaction('r', tables, async () => {
    const [tasks, projects, attachments] = await Promise.all([
      database.tasks.toArray(),
      database.projects.toArray(),
      database.attachments.toArray(),
    ])
    const data = new Map<string, Blob>()
    await database.attachmentData.each((item) => {
      data.set(item.id, new Blob([item.data]))
    })
    return { tasks, projects, attachments, data }
  })
}

export function gzip(blob: Blob): Promise<Blob> {
  return new Response(blob.stream().pipeThrough(new CompressionStream('gzip'))).blob()
}

export function gunzip(compressed: Blob): Promise<Blob> {
  return new Response(compressed.stream().pipeThrough(new DecompressionStream('gzip'))).blob()
}
