import { useCallback, useState } from 'react'
import { useMessages } from '@/i18n/locale'
import { eraseEverything } from '../data/erase-all'
import { useExportSummary } from '../data/use-vault-totals'

export function useEraseSummary(): string {
  const m = useMessages()
  const summary = useExportSummary()
  return m.vault.summary({
    tasks: summary === undefined ? 0 : summary.tasks + summary.subtasks + summary.trashed,
    projects: summary?.projects ?? 0,
    attachments: summary?.files ?? 0,
  })
}

export interface EraseState {
  open: boolean
  busy: boolean
  show: () => void
  onOpenChange: (open: boolean) => void
  confirm: () => void
}

export function useErase(): EraseState {
  const [open, setOpen] = useState<boolean>(false)
  const [busy, setBusy] = useState(false)
  const show = useCallback(() => {
    setOpen(true)
  }, [])
  const onOpenChange = useCallback(
    (next: boolean) => {
      if (!busy) {
        setOpen(next)
      }
    },
    [busy],
  )
  const confirm = useCallback(() => {
    setBusy(true)
    void eraseEverything().then(
      () => {
        globalThis.location.hash = '#/'
        globalThis.location.reload()
        return true
      },
      () => {
        setBusy(false)
      },
    )
  }, [])
  return { open, busy, show, onOpenChange, confirm }
}
