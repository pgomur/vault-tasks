import { useCallback, useState } from 'react'

const COPIED_MS = 2000

export interface CopyText {
  copied: boolean
  copy: (text: string) => void
}

export function useCopyText(): CopyText {
  const [copied, setCopied] = useState(false)
  const copy = useCallback((text: string) => {
    void navigator.clipboard.writeText(text).then(
      () => {
        setCopied(true)
        window.setTimeout(() => {
          setCopied(false)
        }, COPIED_MS)
        return true
      },
      () => false,
    )
  }, [])
  return { copied, copy }
}
