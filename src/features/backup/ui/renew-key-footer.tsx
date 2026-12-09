import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { DialogClose, DialogFooter } from '@/components/ui/dialog'
import { useMessages } from '@/i18n/locale'
import type { RenewFlow } from './use-renew-flow'

interface RenewKeyFooterProps {
  flow: RenewFlow
  onExportNow: () => void
}

export function RenewKeyFooter({ flow, onExportNow }: RenewKeyFooterProps): ReactElement {
  const m = useMessages()
  const kind = flow.stage.kind
  return (
    <DialogFooter>
      <DialogClose asChild>
        <Button type="button" variant="outline">
          {kind === 'done' ? m.vault.close : m.common.cancel}
        </Button>
      </DialogClose>
      {kind === 'confirm' || kind === 'error' ? (
        <Button type="button" onClick={flow.create}>
          {m.vault.renewCreate}
        </Button>
      ) : null}
      {kind === 'show' ? (
        <Button type="button" onClick={flow.save} disabled={!flow.saved}>
          {m.vault.renewSave}
        </Button>
      ) : null}
      {kind === 'done' ? (
        <Button type="button" onClick={onExportNow}>
          {m.vault.exportNow}
        </Button>
      ) : null}
    </DialogFooter>
  )
}
