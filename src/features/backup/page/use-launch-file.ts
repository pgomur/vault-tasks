import { useCallback, useEffect, useState } from 'react'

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

export function useLaunchFile(): [Blob | null, () => void] {
  const [file, setFile] = useState<Blob | null>(null)
  useEffect(() => {
    window.launchQueue?.setConsumer((params) => {
      const [handle] = params.files
      if (handle !== undefined) {
        void handle.getFile().then((opened) => {
          setFile(opened)
          return opened
        })
      }
    })
  }, [])
  const clear = useCallback(() => {
    setFile(null)
  }, [])
  return [file, clear]
}
