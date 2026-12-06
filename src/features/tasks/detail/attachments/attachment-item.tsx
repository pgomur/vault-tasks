import { Download, ExternalLink, FileText, X } from 'lucide-react'
import { type ReactElement, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { removeAttachment } from '@/db/attachments'
import type { Attachment } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { downloadAttachment, openAttachment } from './attachment-actions'
import { formatBytes } from '@/lib/format-bytes'
import { canOpen } from './attachment-utils'
import { useImagePreview } from './use-attachments'

function Thumbnail({ attachment }: { attachment: Attachment }): ReactElement {
  const preview = useImagePreview(attachment)
  return (
    <span className="bg-muted text-muted-foreground flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md">
      {preview === null ? (
        <FileText aria-hidden="true" className="size-4" />
      ) : (
        <img src={preview} alt="" className="size-full object-cover" />
      )}
    </span>
  )
}

function AttachmentButtons({ attachment, readOnly }: { attachment: Attachment; readOnly: boolean }): ReactElement {
  const m = useMessages()
  const open = useCallback(() => {
    void openAttachment(attachment)
  }, [attachment])
  const download = useCallback(() => {
    void downloadAttachment(attachment)
  }, [attachment])
  const remove = useCallback(() => {
    void removeAttachment(attachment.id)
  }, [attachment.id])
  return (
    <span className="text-muted-foreground flex shrink-0 items-center">
      {canOpen(attachment.type) ? (
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          onClick={open}
          aria-label={m.detail.openFile(attachment.name)}
        >
          <ExternalLink aria-hidden="true" />
        </Button>
      ) : null}
      <Button
        variant="ghost"
        size="icon"
        className="size-8"
        onClick={download}
        aria-label={m.detail.downloadFile(attachment.name)}
      >
        <Download aria-hidden="true" />
      </Button>
      {readOnly ? null : (
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          onClick={remove}
          aria-label={m.detail.removeFile(attachment.name)}
        >
          <X aria-hidden="true" />
        </Button>
      )}
    </span>
  )
}

export function AttachmentItem({ attachment, readOnly }: { attachment: Attachment; readOnly: boolean }): ReactElement {
  const m = useMessages()
  return (
    <li className="flex items-center gap-3 rounded-lg border p-2">
      <Thumbnail attachment={attachment} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm" title={attachment.name}>
          {attachment.name}
        </span>
        <span className="text-muted-foreground text-xs">{formatBytes(attachment.size, m.dates.locale)}</span>
      </span>
      <AttachmentButtons attachment={attachment} readOnly={readOnly} />
    </li>
  )
}
