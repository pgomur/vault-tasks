import { Paperclip } from 'lucide-react'
import { type ChangeEvent, type ReactElement, useCallback, useId, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { AttachmentItem } from './attachment-item'
import { useAttachments } from './use-attachments'
import { useFileDrop } from './use-file-drop'
import { type UploadProblem, useUpload } from './use-upload'

function ProblemMessage({ problem }: { problem: UploadProblem }): ReactElement | null {
  const m = useMessages()
  if (problem === null) {
    return null
  }
  return (
    <p role="alert" className="text-warning text-xs">
      {problem.kind === 'noSpace' ? m.detail.noSpace : m.detail.tooLarge(problem.names)}
    </p>
  )
}

const IGNORE = (): void => undefined

function AddFilesButton({ upload }: { upload: (files: File[]) => void }): ReactElement {
  const m = useMessages()
  const input = useRef<HTMLInputElement>(null)
  const pick = useCallback(() => {
    input.current?.click()
  }, [])
  const onChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      upload([...(event.target.files ?? [])])
      event.target.value = ''
    },
    [upload],
  )
  return (
    <>
      <Button variant="ghost" size="sm" onClick={pick} className="text-muted-foreground -mr-2 h-7">
        <Paperclip aria-hidden="true" />
        {m.detail.addFile}
      </Button>
      <input ref={input} type="file" multiple hidden onChange={onChange} aria-label={m.detail.addFile} />
    </>
  )
}

export function AttachmentsField({ taskId, readOnly = false }: { taskId: string; readOnly?: boolean }): ReactElement {
  const m = useMessages()
  const labelId = useId()
  const section = useRef<HTMLElement>(null)
  const attachments = useAttachments(taskId) ?? []
  const [problem, upload] = useUpload(taskId)
  const dragging = useFileDrop(section, readOnly ? IGNORE : upload) && !readOnly
  return (
    <section
      ref={section}
      aria-labelledby={labelId}
      className={cn('-m-2 flex flex-col gap-2 rounded-xl p-2', dragging && 'bg-accent ring-brand ring-2')}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 id={labelId} className="text-muted-foreground text-xs font-medium">
          {m.detail.attachments}
          {attachments.length === 0 ? null : <span className="ml-1.5 tabular-nums">{attachments.length}</span>}
        </h3>
        {readOnly ? null : <AddFilesButton upload={upload} />}
      </div>
      {attachments.length === 0 ? (
        <p className="text-muted-foreground rounded-lg border border-dashed px-3 py-4 text-center text-xs">
          {readOnly ? m.detail.noFiles : m.detail.dropHint}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {attachments.map((attachment) => (
            <AttachmentItem key={attachment.id} attachment={attachment} readOnly={readOnly} />
          ))}
        </ul>
      )}
      <ProblemMessage problem={problem} />
    </section>
  )
}
