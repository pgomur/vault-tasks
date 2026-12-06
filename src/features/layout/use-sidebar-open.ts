import { useCallback, useState } from 'react'

const STORAGE_KEY = 'vault-tasks:sidebar'

function readOpen(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'collapsed'
  } catch {
    return true
  }
}

function persist(open: boolean): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, open ? 'expanded' : 'collapsed')
    return true
  } catch {
    return false
  }
}

export function useSidebarOpen(): [boolean, (open: boolean) => void] {
  const [open, setOpen] = useState(readOpen)
  const change = useCallback((next: boolean) => {
    setOpen(next)
    persist(next)
  }, [])
  return [open, change]
}
