import { useCallback, useState } from 'react'

export interface DialogState {
  mounted: boolean
  open: boolean
  show: () => void
  onOpenChange: (open: boolean) => void
}

export function useDialogState(): DialogState {
  const [open, setOpen] = useState<boolean | null>(null)
  const show = useCallback(() => {
    setOpen(true)
  }, [])
  const onOpenChange = useCallback((next: boolean) => {
    setOpen(next)
  }, [])
  return { mounted: open !== null, open: open === true, show, onOpenChange }
}
