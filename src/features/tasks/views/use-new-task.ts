import { useCallback, useState } from 'react'
import type { NewTask } from '@/db/tasks'

type Defaults = Omit<NewTask, 'title'>

export interface NewTaskState {
  open: boolean
  defaults: Defaults | null
  openNew: () => void
  openOn: (dueDate: string) => void
  setOpen: (open: boolean) => void
}

export function useNewTask(): NewTaskState {
  const [open, setOpen] = useState(false)
  const [defaults, setDefaults] = useState<Defaults | null>(null)
  const openNew = useCallback(() => {
    setDefaults(null)
    setOpen(true)
  }, [])
  const openOn = useCallback((dueDate: string) => {
    setDefaults({ dueDate })
    setOpen(true)
  }, [])
  return { open, defaults, openNew, openOn, setOpen }
}
