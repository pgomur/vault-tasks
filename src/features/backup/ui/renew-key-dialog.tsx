import type { ReactElement } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useOpenSession } from '@/hooks/use-open-session'
import { useMessages } from '@/i18n/locale'
import { RecoveryStep } from './recovery-step'
import { RenewKeyFooter } from './renew-key-footer'
import { ResultStep } from './status-steps'
import { type RenewFlow, type RenewStage, useRenewFlow } from './use-renew-flow'

function RenewBody({ flow }: { flow: RenewFlow }): ReactElement | null {
  const m = useMessages()
  const { stage } = flow
  if (stage.kind === 'show') {
    return <RecoveryStep code={stage.recovery.code} onSavedChange={flow.setSaved} />
  }
  return stage.kind === 'error' ? (
    <ResultStep ok={false} title={m.vault.keyCardTitle} body={m.vault.renewFailed} />
  ) : null
}

type VaultMessages = ReturnType<typeof useMessages>['vault']

function headerText(kind: RenewStage['kind'], vault: VaultMessages): { title: string; description: string } {
  if (kind === 'show') {
    return { title: vault.renewShowTitle, description: vault.recoveryBody }
  }
  if (kind === 'done') {
    return { title: vault.renewDoneTitle, description: vault.renewDoneBody }
  }
  return { title: vault.renewTitle, description: vault.renewBody }
}

function RenewContent({ onExportNow }: { onExportNow: () => void }): ReactElement {
  const m = useMessages()
  const flow = useRenewFlow()
  const header = headerText(flow.stage.kind, m.vault)
  return (
    <DialogContent showCloseButton={false} className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{header.title}</DialogTitle>
        <DialogDescription>{header.description}</DialogDescription>
      </DialogHeader>
      <RenewBody flow={flow} />
      <RenewKeyFooter flow={flow} onExportNow={onExportNow} />
    </DialogContent>
  )
}

interface RenewKeyDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onExportNow: () => void
}

export function RenewKeyDialog({ open, onOpenChange, onExportNow }: RenewKeyDialogProps): ReactElement {
  const session = useOpenSession(open)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <RenewContent key={session} onExportNow={onExportNow} />
    </Dialog>
  )
}
