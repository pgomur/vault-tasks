import type { ReactElement } from 'react'
import { useMessages } from '@/i18n/locale'
import type { ImportMode } from '../data/apply'
import { FileStep } from './file-step'
import { ReviewStep } from './review-step'
import { ResultStep, WorkingStep } from './status-steps'
import { UnlockStep } from './unlock-step'
import type { ImportFlow } from './use-import-flow'

interface ImportStageViewProps {
  flow: ImportFlow
  mode: ImportMode
  onModeChange: (mode: ImportMode) => void
}

export function ImportStageView({ flow, mode, onModeChange }: ImportStageViewProps): ReactElement {
  const m = useMessages()
  const { stage } = flow
  if (stage.kind === 'file') {
    return <FileStep error={stage.error} onChoose={flow.choose} />
  }
  if (stage.kind === 'unlock') {
    return <UnlockStep source={stage.source} error={stage.error} initialKind={stage.secret} onUnlock={flow.unlock} />
  }
  if (stage.kind === 'working') {
    return <WorkingStep step={stage.step} />
  }
  if (stage.kind === 'review') {
    return <ReviewStep review={stage.review} mode={mode} onModeChange={onModeChange} />
  }
  return stage.kind === 'done' ? (
    <ResultStep ok title={m.vault.importDoneTitle} body={m.vault.importDoneBody} />
  ) : (
    <ResultStep ok={false} title={m.vault.importFailed} body={m.vault.errors[stage.code]} />
  )
}
