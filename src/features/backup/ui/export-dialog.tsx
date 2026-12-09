import { type ReactElement, type SyntheticEvent, useCallback, useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useOpenSession } from '@/hooks/use-open-session'
import { useMessages } from '@/i18n/locale'
import { ExportFooter } from './export-footer'
import { ExportSummaryCard } from './export-summary-card'
import { PasswordFields } from './password-fields'
import { RecoveryStep } from './recovery-step'
import { ResultStep, WorkingStep } from './status-steps'
import { type ExportFlow, useExportFlow } from './use-export-flow'

function ExportStageView({
  flow,
  onSavedChange,
}: {
  flow: ExportFlow
  onSavedChange: (saved: boolean) => void
}): ReactElement | null {
  const m = useMessages()
  const submit = useCallback(
    (event: SyntheticEvent<HTMLFormElement>) => {
      event.preventDefault()
      flow.next()
    },
    [flow],
  )
  const { stage } = flow
  if (stage.kind === 'password') {
    return (
      <form id="vault-export-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
        <ExportSummaryCard />
        <PasswordFields state={flow.password} showErrors={flow.attempted} />
      </form>
    )
  }
  if (stage.kind === 'recovery') {
    return flow.plan === null || flow.plan.code === null ? null : (
      <RecoveryStep code={flow.plan.code} onSavedChange={onSavedChange} />
    )
  }
  if (stage.kind === 'working') {
    return <WorkingStep step={stage.step} />
  }
  return stage.kind === 'done' ? (
    <ResultStep ok title={m.vault.exportDoneTitle} body={m.vault.exportDoneBody(stage.name)} />
  ) : (
    <ResultStep ok={false} title={m.vault.exportFailed} body={m.vault.errors[stage.code]} />
  )
}

function ExportContent(): ReactElement {
  const m = useMessages()
  const flow = useExportFlow()
  const [saved, setSaved] = useState(false)
  const busy = flow.stage.kind === 'working'
  const guard = useCallback(
    (event: Event) => {
      if (busy) {
        event.preventDefault()
      }
    },
    [busy],
  )
  const recovery = flow.stage.kind === 'recovery'
  return (
    <DialogContent showCloseButton={false} onEscapeKeyDown={guard} onInteractOutside={guard} className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{recovery ? m.vault.recoveryTitle : m.vault.exportTitle}</DialogTitle>
        <DialogDescription>{recovery ? m.vault.recoveryBody : m.vault.exportBody}</DialogDescription>
      </DialogHeader>
      <ExportStageView flow={flow} onSavedChange={setSaved} />
      <ExportFooter flow={flow} saved={saved} />
    </DialogContent>
  )
}

interface ExportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ExportDialog({ open, onOpenChange }: ExportDialogProps): ReactElement {
  const session = useOpenSession(open)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <ExportContent key={session} />
    </Dialog>
  )
}
