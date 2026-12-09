import { History } from 'lucide-react'
import { type ReactElement, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ConfirmDialog } from '@/features/tasks/trash/confirm-dialog'
import { useNow } from '@/hooks/use-now'
import { useMessages } from '@/i18n/locale'
import { formatFullDate, formatRelative } from '@/lib/dates'
import { useImportUndoAt } from '../data/use-vault-meta'
import { useUndoImport } from './use-undo-import'

export function UndoImportCard(): ReactElement | null {
  const m = useMessages()
  const at = useImportUndoAt()
  const now = useNow()
  const undo = useUndoImport(at, now)
  const { cancel } = undo
  const onOpenChange = useCallback(
    (open: boolean) => {
      if (!open) {
        cancel()
      }
    },
    [cancel],
  )
  if (typeof at !== 'number' || undo.expiresAt === null) {
    return null
  }
  const until = formatFullDate(undo.expiresAt, m.dates.locale)
  return (
    <Card className="py-4 shadow-none">
      <CardContent className="flex flex-col gap-3 px-4 sm:flex-row sm:items-center">
        <span className="bg-muted text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-full">
          <History aria-hidden="true" className="size-5" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-medium">{m.vault.undoTitle}</span>
          <span className="text-muted-foreground text-sm">
            {m.vault.undoBody(formatRelative(at, now, m.dates), until)}
          </span>
        </span>
        <span className="flex gap-2">
          <Button variant="ghost" onClick={undo.discard} disabled={undo.busy}>
            {m.vault.discard}
          </Button>
          <Button variant="outline" onClick={undo.request} disabled={undo.busy}>
            {m.vault.undo}
          </Button>
        </span>
      </CardContent>
      <ConfirmDialog
        open={undo.confirmChanges !== null}
        title={m.vault.undoConfirmTitle}
        body={m.vault.undoConfirmBody(undo.confirmChanges ?? 0)}
        action={m.vault.undo}
        onOpenChange={onOpenChange}
        onConfirm={undo.confirm}
      />
    </Card>
  )
}
