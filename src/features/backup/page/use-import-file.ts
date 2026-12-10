import { type ChangeEvent, type RefObject, useCallback, useEffect, useRef, useState } from 'react'

interface LaunchParams {
  files: readonly FileSystemFileHandle[]
}

interface LaunchQueue {
  setConsumer: (consumer: (params: LaunchParams) => void) => void
}

declare global {
  interface Window {
    launchQueue?: LaunchQueue
  }
}

export interface ImportFile {
  file: Blob | null
  open: boolean
  input: RefObject<HTMLInputElement | null>
  pick: () => void
  onPicked: (event: ChangeEvent<HTMLInputElement>) => void
  clear: () => void
}

export function useImportFile(): ImportFile {
  const [file, setFile] = useState<Blob | null>(null)
  const [open, setOpen] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    window.launchQueue?.setConsumer((params) => {
      const [handle] = params.files
      if (handle !== undefined) {
        void handle.getFile().then((opened) => {
          setFile(opened)
          setOpen(true)
          return opened
        })
      }
    })
  }, [])
  const pick = useCallback(() => {
    input.current?.click()
  }, [])
  const onPicked = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0]
    event.target.value = ''
    if (picked !== undefined) {
      setFile(picked)
      setOpen(true)
    }
  }, [])
  const clear = useCallback(() => {
    setOpen(false)
  }, [])
  return { file, open, input, pick, onPicked, clear }
}
