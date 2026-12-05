import { useCallback, useState } from 'react'
import { addAttachments } from '@/db/attachments'

export type UploadProblem = { kind: 'tooLarge'; names: string } | { kind: 'noSpace' } | null

export function useUpload(taskId: string): [UploadProblem, (files: readonly File[]) => void] {
  const [problem, setProblem] = useState<UploadProblem>(null)
  const upload = useCallback(
    (files: readonly File[]) => {
      if (files.length === 0) {
        return
      }
      setProblem(null)
      void addAttachments(taskId, files).then(
        (result) => {
          setProblem(result.tooLarge.length === 0 ? null : { kind: 'tooLarge', names: result.tooLarge.join(', ') })
          return result
        },
        () => {
          setProblem({ kind: 'noSpace' })
        },
      )
    },
    [taskId],
  )
  return [problem, upload]
}
