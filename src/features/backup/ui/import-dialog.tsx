import { type ReactElement, useCallback, useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useOpenSession } from '@/hooks/use-open-session'
import { useMessages } from '@/i18n/locale'
import type { ImportMode } from '../data/apply'
import { ImportFooter } from './import-footer'
import { ImportStageView } from './import-stage-view'
import { useImportFlow } from './use-import-flow'

function ImportContent({ initialFile }: { initialFile: Blob | null }): ReactElement {
  const m = useMessages()
  const flow = useImportFlow()
  const [mode, setMode] = useState<ImportMode>('merge')
  const { choose, confirm, stage } = flow
  useEffect(() => {
    if (initialFile !== null) {
      choose(initialFile)
    }
  }, [choose, initialFile])
  const busy = stage.kind === 'working'
  const guard = useCallback(
    (event: Event) => {
      if (busy) {
        event.preventDefault()
      }
    },
    [busy],
  )
  const onImport = useCallback(() => {
    if (stage.kind === 'review') {
      confirm(stage.review, mode)
    }
  }, [confirm, mode, stage])
  return (
    <DialogContent showCloseButton={false} onEscapeKeyDown={guard} onInteractOutside={guard} className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{m.vault.importTitle}</DialogTitle>
        <DialogDescription>{m.vault.importBody}</DialogDescription>
      </DialogHeader>
      <ImportStageView flow={flow} mode={mode} onModeChange={setMode} />
      <ImportFooter flow={flow} onImport={onImport} />
    </DialogContent>
  )
}

interface ImportDialogProps {
  open: boolean
  initialFile: Blob | null
  onOpenChange: (open: boolean) => void
}

export function ImportDialog({ open, initialFile, onOpenChange }: ImportDialogProps): ReactElement {
  const session = useOpenSession(open)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <ImportContent key={session} initialFile={initialFile} />
    </Dialog>
  )
}
