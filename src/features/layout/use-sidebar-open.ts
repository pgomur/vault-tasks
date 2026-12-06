import { useCallback, useState } from 'react'
import { readStored, writeStored } from '@/lib/stored-value'

const STORAGE_KEY = 'vault-tasks:sidebar'

export function useSidebarOpen(): [boolean, (open: boolean) => void] {
  const [open, setOpen] = useState(() => readStored(STORAGE_KEY) !== 'collapsed')
  const change = useCallback((next: boolean) => {
    setOpen(next)
    writeStored(STORAGE_KEY, next ? 'expanded' : 'collapsed')
  }, [])
  return [open, change]
}
