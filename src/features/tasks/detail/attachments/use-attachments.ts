import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { attachmentBlob, listAttachments } from '@/db/attachments'
import type { Attachment } from '@/db/types'
import { isImage } from './attachment-utils'

export function useAttachments(taskId: string): Attachment[] | undefined {
  return useLiveQuery(() => listAttachments(taskId), [taskId])
}

export function useImagePreview(attachment: Attachment): string | null {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    let created: string | null = null
    let active = isImage(attachment.type)
    if (active) {
      void attachmentBlob(attachment).then((blob) => {
        if (active && blob !== null) {
          created = URL.createObjectURL(blob)
          setUrl(created)
        }
        return blob
      })
    }
    return () => {
      active = false
      if (created !== null) {
        URL.revokeObjectURL(created)
      }
    }
  }, [attachment])
  return url
}
