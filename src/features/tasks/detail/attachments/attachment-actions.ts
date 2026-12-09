import { attachmentBlob, removeAttachment } from '@/db/attachments'
import type { Attachment } from '@/db/types'
import { downloadBlob, openBlob, releaseBlob } from '@/lib/download'
import { canOpen } from './attachment-utils'

export async function openAttachment(attachment: Attachment): Promise<void> {
  const blob = await attachmentBlob(attachment)
  if (blob === null) {
    return
  }
  if (!canOpen(attachment.type)) {
    downloadBlob(blob, attachment.name)
    return
  }
  openBlob(attachment.id, blob)
}

export async function downloadAttachment(attachment: Attachment): Promise<void> {
  const blob = await attachmentBlob(attachment)
  if (blob !== null) {
    downloadBlob(blob, attachment.name)
  }
}

export async function deleteAttachment(attachment: Attachment): Promise<void> {
  await removeAttachment(attachment.id)
  releaseBlob(attachment.id)
}
