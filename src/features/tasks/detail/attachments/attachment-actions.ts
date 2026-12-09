import { attachmentBlob } from '@/db/attachments'
import type { Attachment } from '@/db/types'
import { downloadBlob, withObjectUrl } from '@/lib/download'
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
  withObjectUrl(blob, (url) => {
    window.open(url, '_blank', 'noopener')
  })
}

export async function downloadAttachment(attachment: Attachment): Promise<void> {
  const blob = await attachmentBlob(attachment)
  if (blob !== null) {
    downloadBlob(blob, attachment.name)
  }
}
