import { useCallback, useState } from 'react'

export interface Confirm {
  open: boolean
  ask: () => void
  setOpen: (open: boolean) => void
}

export function useConfirm(): Confirm {
  const [open, setOpen] = useState(false)
  const ask = useCallback(() => {
    setOpen(true)
  }, [])
  return { open, ask, setOpen }
}
