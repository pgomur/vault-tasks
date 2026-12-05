import { attachmentBlob } from '@/db/attachments'
import type { Attachment } from '@/db/types'

const REVOKE_AFTER_MS = 60_000

async function withUrl(attachment: Attachment, apply: (url: string) => void): Promise<void> {
  const blob = await attachmentBlob(attachment)
  if (blob === null) {
    return
  }
  const url = URL.createObjectURL(blob)
  apply(url)
  window.setTimeout(() => {
    URL.revokeObjectURL(url)
  }, REVOKE_AFTER_MS)
}

export function openAttachment(attachment: Attachment): Promise<void> {
  return withUrl(attachment, (url) => {
    window.open(url, '_blank', 'noopener')
  })
}

export function downloadAttachment(attachment: Attachment): Promise<void> {
  return withUrl(attachment, (url) => {
    const link = document.createElement('a')
    link.href = url
    link.download = attachment.name
    link.click()
  })
}
