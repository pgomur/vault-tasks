import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { DialogClose, DialogFooter } from '@/components/ui/dialog'
import { useMessages } from '@/i18n/locale'
import type { ExportFlow } from './use-export-flow'

interface ExportFooterProps {
  flow: ExportFlow
  saved: boolean
}

export function ExportFooter({ flow, saved }: ExportFooterProps): ReactElement | null {
  const m = useMessages()
  const kind = flow.stage.kind
  if (kind === 'working') {
    return null
  }
  const close = (
    <DialogClose asChild>
      <Button type="button" variant="outline">
        {kind === 'done' || kind === 'error' ? m.vault.close : m.common.cancel}
      </Button>
    </DialogClose>
  )
  return (
    <DialogFooter>
      {kind === 'recovery' ? (
        <Button type="button" variant="outline" onClick={flow.back}>
          {m.vault.back}
        </Button>
      ) : (
        close
      )}
      {kind === 'password' ? (
        <Button type="submit" form="vault-export-form" disabled={flow.plan === null}>
          {flow.plan?.code === null ? m.vault.exportAction : m.vault.continue}
        </Button>
      ) : null}
      {kind === 'recovery' ? (
        <Button type="button" onClick={flow.start} disabled={!saved}>
          {m.vault.exportAction}
        </Button>
      ) : null}
      {kind === 'error' ? (
        <Button type="button" onClick={flow.back}>
          {m.vault.retry}
        </Button>
      ) : null}
    </DialogFooter>
  )
}
