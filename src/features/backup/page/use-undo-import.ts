import { useCallback, useEffect, useState } from 'react'
import { changesSince, expireImportUndo, undoExpiresAt } from '../data/undo-expiry'

export interface UndoImport {
  expiresAt: number | null
  busy: boolean
  confirmChanges: number | null
  request: () => void
  confirm: () => void
  cancel: () => void
  discard: () => void
}

export function useUndoImport(importedAt: number | null | undefined, now: number): UndoImport {
  const [busy, setBusy] = useState(false)
  const [confirmChanges, setConfirmChanges] = useState<number | null>(null)
  const expiresAt = typeof importedAt === 'number' ? undoExpiresAt(importedAt) : null
  const expired = expiresAt !== null && now >= expiresAt
  useEffect(() => {
    if (expired) {
      void expireImportUndo(now)
    }
  }, [expired, now])
  const confirm = useCallback(() => {
    setConfirmChanges(null)
    setBusy(true)
    void import('./undo-actions')
      .then((actions) => actions.undoAndReload())
      .finally(() => {
        setBusy(false)
      })
  }, [])
  const request = useCallback(() => {
    if (typeof importedAt !== 'number') {
      return
    }
    void changesSince(importedAt).then((changes) => {
      if (changes === 0) {
        confirm()
      } else {
        setConfirmChanges(changes)
      }
      return changes
    })
  }, [confirm, importedAt])
  const cancel = useCallback(() => {
    setConfirmChanges(null)
  }, [])
  const discard = useCallback(() => {
    void import('../data/import').then((actions) => actions.discardUndo())
  }, [])
  return { expiresAt: expired ? null : expiresAt, busy, confirmChanges, request, confirm, cancel, discard }
}
