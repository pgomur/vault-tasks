import { useCallback, useState } from 'react'
import type { VaultErrorCode } from '../vtsk/errors'
import { runExport } from './export-run'
import { errorCode, type FlowStep } from './flow-types'
import { backupFileName, pickSaveTarget } from './save-target'
import { type RecoveryPlan, useRecoveryPlan } from './use-fresh-recovery'
import { type PasswordState, usePasswordState } from './use-password-state'

export type ExportStage =
  | { kind: 'password' }
  | { kind: 'recovery' }
  | { kind: 'working'; step: FlowStep }
  | { kind: 'done'; name: string }
  | { kind: 'error'; code: VaultErrorCode }

export interface ExportFlow {
  stage: ExportStage
  password: PasswordState
  plan: RecoveryPlan | null
  attempted: boolean
  next: () => void
  start: () => void
  back: () => void
}

export function useExportFlow(): ExportFlow {
  const [stage, setStage] = useState<ExportStage>({ kind: 'password' })
  const [attempted, setAttempted] = useState(false)
  const password = usePasswordState()
  const plan = useRecoveryPlan()
  const onStep = useCallback((step: FlowStep) => {
    setStage({ kind: 'working', step })
  }, [])
  const start = useCallback(() => {
    if (plan === null) {
      return
    }
    void (async () => {
      const target = await pickSaveTarget(backupFileName(new Date()))
      if (target === null) {
        return
      }
      onStep('key')
      try {
        await runExport({
          password: password.value,
          recovery: plan.info,
          isNewRecovery: plan.code !== null,
          target,
          onStep,
        })
        setStage({ kind: 'done', name: target.name })
      } catch (error) {
        setStage({ kind: 'error', code: errorCode(error) })
      }
    })()
  }, [onStep, password.value, plan])
  const next = useCallback(() => {
    setAttempted(true)
    if (!password.ready || plan === null) {
      return
    }
    if (plan.code === null) {
      start()
    } else {
      setStage({ kind: 'recovery' })
    }
  }, [password.ready, plan, start])
  const back = useCallback(() => {
    setStage({ kind: 'password' })
  }, [])
  return { stage, password, plan, attempted, next, start, back }
}
