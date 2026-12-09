import { db, type VaultDB } from '@/db/db'
import type { VaultContents } from './payload'

export function readVault(database: VaultDB = db): Promise<VaultContents> {
  const tables = [database.tasks, database.projects, database.attachments, database.attachmentData]
  return database.transaction('r', tables, async () => {
    const [tasks, projects, attachments, stored] = await Promise.all([
      database.tasks.toArray(),
      database.projects.toArray(),
      database.attachments.toArray(),
      database.attachmentData.toArray(),
    ])
    return { tasks, projects, attachments, data: new Map(stored.map((item) => [item.id, item.data])) }
  })
}

export function gzip(blob: Blob): Promise<ArrayBuffer> {
  return new Response(blob.stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()
}

export function gunzip(buffer: ArrayBuffer): Promise<Blob> {
  return new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).blob()
}
