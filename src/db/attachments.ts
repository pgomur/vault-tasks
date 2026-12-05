import { db, type VaultDB } from './db'
import type { Attachment } from './types'

export const MAX_ATTACHMENT_BYTES = 25 * 1024 * 1024

export interface AttachmentFile {
  name: string
  type: string
  size: number
  arrayBuffer: () => Promise<ArrayBuffer>
}

export interface AddAttachmentsResult {
  added: number
  tooLarge: string[]
}

export async function addAttachments(
  taskId: string,
  files: readonly AttachmentFile[],
  database: VaultDB = db,
): Promise<AddAttachmentsResult> {
  const accepted = files.filter((file) => file.size <= MAX_ATTACHMENT_BYTES)
  const tooLarge = files.filter((file) => file.size > MAX_ATTACHMENT_BYTES).map((file) => file.name)
  const contents = await Promise.all(accepted.map((file) => file.arrayBuffer()))
  const now = Date.now()
  const records = accepted.map((file, index) => ({
    meta: {
      id: crypto.randomUUID(),
      taskId,
      name: file.name,
      type: file.type,
      size: file.size,
      createdAt: now + index,
    },
    data: contents[index] ?? new ArrayBuffer(0),
  }))
  const added = await database.transaction(
    'rw',
    [database.tasks, database.attachments, database.attachmentData],
    async () => {
      const task = await database.tasks.get(taskId)
      if (task === undefined || task.deleted !== undefined || task.trashedAt !== null) {
        return 0
      }
      await database.attachments.bulkAdd(records.map((record) => record.meta))
      await database.attachmentData.bulkAdd(records.map((record) => ({ id: record.meta.id, data: record.data })))
      return records.length
    },
  )
  return { added, tooLarge }
}

export function listAttachments(taskId: string, database: VaultDB = db): Promise<Attachment[]> {
  return database.attachments.where('taskId').equals(taskId).sortBy('createdAt')
}

export async function attachmentBlob(attachment: Attachment, database: VaultDB = db): Promise<Blob | null> {
  const stored = await database.attachmentData.get(attachment.id)
  return stored === undefined ? null : new Blob([stored.data], { type: attachment.type })
}

export async function removeAttachment(id: string, database: VaultDB = db): Promise<void> {
  await database.transaction('rw', [database.attachments, database.attachmentData], async () => {
    await database.attachments.delete(id)
    await database.attachmentData.delete(id)
  })
}
