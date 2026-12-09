import { listAttachments } from '@/db/attachments'
import { VaultDB } from '@/db/db'
import { buildPayload, type ParsedPayload, parsePayload } from './payload'
import { readVault } from './read-vault'

export function freshDb(): VaultDB {
  return new VaultDB(`test-${crypto.randomUUID()}`)
}

export async function exportFrom(database: VaultDB): Promise<ParsedPayload> {
  return parsePayload(buildPayload(await readVault(database), 1))
}

export function textFile(
  name: string,
  text: string,
): { name: string; type: string; size: number; arrayBuffer: () => Promise<ArrayBuffer> } {
  const bytes = new TextEncoder().encode(text)
  return { name, type: 'text/plain', size: bytes.length, arrayBuffer: () => Promise.resolve(bytes.buffer) }
}

export async function firstFileId(taskId: string, database: VaultDB): Promise<string> {
  const [first] = await listAttachments(taskId, database)
  if (first === undefined) {
    throw new Error('No files')
  }
  return first.id
}
