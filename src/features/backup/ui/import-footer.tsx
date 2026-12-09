import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { DialogClose, DialogFooter } from '@/components/ui/dialog'
import { useMessages } from '@/i18n/locale'
import type { ImportFlow } from './use-import-flow'

interface ImportFooterProps {
  flow: ImportFlow
  onImport: () => void
}

export function ImportFooter({ flow, onImport }: ImportFooterProps): ReactElement | null {
  const m = useMessages()
  const kind = flow.stage.kind
  if (kind === 'working') {
    return null
  }
  const finished = kind === 'done' || kind === 'error'
  return (
    <DialogFooter>
      <DialogClose asChild>
        <Button type="button" variant="outline">
          {finished ? m.vault.close : m.common.cancel}
        </Button>
      </DialogClose>
      {kind === 'unlock' ? (
        <Button type="submit" form="vault-import-form">
          {m.vault.unlock}
        </Button>
      ) : null}
      {kind === 'review' ? (
        <Button type="button" onClick={onImport}>
          {m.vault.importAction}
        </Button>
      ) : null}
      {kind === 'error' ? (
        <Button type="button" onClick={flow.restart}>
          {m.vault.retry}
        </Button>
      ) : null}
    </DialogFooter>
  )
}
